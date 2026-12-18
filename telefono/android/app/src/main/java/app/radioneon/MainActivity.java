package app.radioneon;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.widget.Toast;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.Map;

/**
 * La Radio Neon sul telefono: la stessa pagina del Mac (radio.html) in una WebView, servita dal servitore locale.
 * L'audio resta uno solo, nella pagina; il servizio (ServizioRadio) tiene viva l'app a schermo spento e mostra l'avviso con i comandi.
 */
public class MainActivity extends Activity {
    static final String TAG = "RadioNeon";
    static MainActivity attiva;

    private WebView web;
    private Servitore servitore;
    private final Handler h = new Handler(Looper.getMainLooper());
    private boolean inVista;
    private boolean servizioAcceso;
    private String ultimo = "";
    private boolean tuttoSchermo;

    // aggiornamenti dei contenuti (Aggiornatore): controllo all'avvio e poi ogni 6 ore
    private Aggiornatore aggiornatore;
    private String sitoOnline = "";            // la pagina per scaricare l'app (aggiorna.txt nelle risorse)
    private volatile boolean daRicaricare;     // ci sono file nuovi: si ricarica la pagina appena la radio è ferma
    private long ultimoControllo;
    private boolean avvisoAppDato;
    private boolean suonaOra;
    private final long aperta = System.currentTimeMillis();

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        attiva = this;
        Window w = getWindow();
        w.setStatusBarColor(Color.rgb(5, 4, 26));
        w.setNavigationBarColor(Color.rgb(5, 4, 26));
        w.getDecorView().setBackgroundColor(Color.rgb(5, 4, 26));

        Servitore.Fonte fonte = nome -> leggiRisorsa("sito/" + nome);
        try {
            sitoOnline = new String(leggiRisorsa("aggiorna.txt"), java.nio.charset.StandardCharsets.UTF_8).trim();
            if (sitoOnline.startsWith("https://")) {
                aggiornatore = new Aggiornatore(getFilesDir(), fonte, sitoOnline + "contenuti/", leggiRisorsa("chiave.der"));
                fonte = aggiornatore.fonte();
            }
        } catch (Exception e) {
            Log.w(TAG, "aggiornamenti spenti", e);
        }
        servitore = new Servitore(fonte, new File(getFilesDir(), "impostazioni.json"));
        int porta;
        try {
            porta = servitore.avvia();
        } catch (IOException e) {
            Log.e(TAG, "servitore", e);
            finish();
            return;
        }

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(5, 4, 26));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);   // la radio parte da sola all'apertura, come sul Mac
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        final String casa = "http://127.0.0.1:" + porta;
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (u.toString().startsWith(casa + "/")) return false;
                // i siti delle radio si aprono nel browser del telefono, non dentro la radio
                if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.i(TAG, "pagina: " + m.message());
                return true;
            }
        });
        web.addJavascriptInterface(new Ponte(), "Telefono");
        setContentView(web);
        web.loadUrl(casa + "/?telefono=1");

        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);   // l'avviso con i comandi della radio
        }
        h.postDelayed(controllo, 1500);
    }

    private byte[] leggiRisorsa(String nome) throws IOException {
        try (InputStream in = getAssets().open(nome)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[65536];
            int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            return o.toByteArray();
        }
    }

    // ogni secondo e mezzo: com'è la radio (suona? quale? che brano?) → avviso del servizio
    private final Runnable controllo = new Runnable() {
        @Override
        public void run() {
            if (web == null) return;
            web.evaluateJavascript("window.statoPannello ? statoPannello(false) : ''", v -> aggiorna(v));
            long ora = System.currentTimeMillis();
            if (aggiornatore != null && ora - ultimoControllo > 6 * 3600 * 1000L) { ultimoControllo = ora; controllaOnline(); }
            // appena aperta l'app si ricarica subito (la radio riparte da sola); dopo, si aspetta che la radio sia ferma
            if (daRicaricare && (!suonaOra || ora - aperta < 30000)) ricarica();
            h.postDelayed(this, 1500);
        }
    };

    @SuppressWarnings("unchecked")
    private void aggiorna(String v) {
        try {
            Object o = Json.leggi(v);   // la WebView restituisce il testo JSON dentro una stringa JSON
            if (!(o instanceof String) || ((String) o).isEmpty()) return;
            Map<String, Object> st = (Map<String, Object>) Json.leggi((String) o);
            boolean suona = Boolean.TRUE.equals(st.get("suona"));
            suonaOra = suona;
            String nome = String.valueOf(st.get("nome"));
            String brano = String.valueOf(st.get("brano"));
            String spia = String.valueOf(st.get("spia"));
            String firma = suona + "|" + nome + "|" + brano;
            if (!firma.equals(ultimo)) Log.i(TAG, "stato: suona=" + suona + " spia=" + spia + " radio=" + nome + " brano=" + brano);
            if (suona && !servizioAcceso) {
                if (!inVista && Build.VERSION.SDK_INT >= 31) return;   // da dietro Android non lascia partire il servizio: lo farà al ritorno
                servizioAcceso = true;
                ultimo = firma;
                Intent i = new Intent(this, ServizioRadio.class).putExtra("nome", nome).putExtra("brano", brano).putExtra("suona", true);
                if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
            } else if (servizioAcceso && !suona && inVista) {
                servizioAcceso = false;   // fermata dall'app: niente avviso
                stopService(new Intent(this, ServizioRadio.class));
            } else if (servizioAcceso && !firma.equals(ultimo)) {
                startService(new Intent(this, ServizioRadio.class).setAction(ServizioRadio.AGGIORNA)
                        .putExtra("nome", nome).putExtra("brano", brano).putExtra("suona", suona));
            }
            ultimo = firma;
        } catch (RuntimeException e) {
            Log.w(TAG, "stato", e);
        }
    }

    private void controllaOnline() {
        Aggiornatore ag = aggiornatore;
        Thread t = new Thread(() -> {
            try {
                long prima = ag.versione();
                boolean nuovo = ag.controlla();
                Log.i(TAG, "aggiornamenti: " + (nuovo ? "scaricata la versione " + ag.versione() + " (prima " + prima + ")" : "niente di nuovo") + ", app online " + ag.apkOnline);
                if (nuovo) { servitore.caricaStazioni(); daRicaricare = true; }
                h.post(this::avvisoApp);
            } catch (Exception e) {
                Log.w(TAG, "aggiornamenti: " + e);
            }
        }, "radio-aggiornamenti");
        t.setDaemon(true);
        t.start();
    }

    // file nuovi: la pagina si ricarica (le impostazioni restano: stanno nel servitore)
    private void ricarica() {
        daRicaricare = false;
        avvisoAppDato = false;
        if (web == null || tuttoSchermo) { daRicaricare = web != null; return; }
        Log.i(TAG, "aggiornamenti: ricarico la pagina");
        web.reload();
        Toast.makeText(this, "Radio Neon aggiornata", Toast.LENGTH_SHORT).show();
        h.postDelayed(this::avvisoApp, 4000);
    }

    // c'è un'app più nuova da installare (cambi che non arrivano da soli: servizio, avviso, permessi): lo dice la pagina
    @SuppressWarnings("deprecation")
    private void avvisoApp() {
        if (aggiornatore == null || web == null || avvisoAppDato) return;
        try {
            long mia = Build.VERSION.SDK_INT >= 28 ? getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode()
                    : getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
            if (aggiornatore.apkOnline > mia) {
                avvisoAppDato = true;
                web.evaluateJavascript("window.avvisoApp && avvisoApp()", null);
            }
        } catch (PackageManager.NameNotFoundException ignored) { }
    }

    /** Un comando dall'avviso, dalle cuffie o dallo schermo bloccato: alterna, ferma, avanti, indietro. */
    static void comando(String fai) {
        MainActivity a = attiva;
        if (a == null || a.web == null || !fai.matches("[a-z]{1,12}")) return;
        a.h.post(() -> {
            if (a.web != null) a.web.evaluateJavascript("window.comandoPannello && comandoPannello({fai:'" + fai + "'})", null);
        });
    }

    /** L'avviso è stato chiuso con ✕: la radio è ferma e il servizio spento. */
    static void servizioChiuso() {
        MainActivity a = attiva;
        if (a != null) a.servizioAcceso = false;
    }

    final class Ponte {
        @JavascriptInterface
        public void tuttoSchermo(boolean si) {
            h.post(() -> impostaTuttoSchermo(si));
        }

        @JavascriptInterface
        public void apriScaricamento() {
            // la pagina per scaricare la versione nuova dell'app, in Chrome (solo l'indirizzo scritto nell'app)
            h.post(() -> {
                if (!sitoOnline.startsWith("https://")) return;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(sitoOnline))); } catch (Exception ignored) { }
            });
        }
    }

    private void impostaTuttoSchermo(boolean si) {
        tuttoSchermo = si;
        setRequestedOrientation(si ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        Window w = getWindow();
        if (si) w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {   // il visual riempie anche lo spazio accanto alla fotocamera
            WindowManager.LayoutParams p = w.getAttributes();
            p.layoutInDisplayCutoutMode = si ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
            w.setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(!si);   // a tutto schermo la pagina va fino ai bordi, fotocamera compresa
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                if (si) {
                    c.hide(WindowInsets.Type.systemBars());
                    c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                } else {
                    c.show(WindowInsets.Type.systemBars());
                }
            }
        } else {
            w.getDecorView().setSystemUiVisibility(si ? View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY : 0);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // prima chiude ciò che è aperto nella pagina (tutto schermo, galleria, colori); poi la radio va dietro e continua a suonare
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("window.indietroTelefono ? indietroTelefono() : 'no'", v -> {
            if (!"\"ok\"".equals(v)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        inVista = true;
    }

    @Override
    protected void onPause() {
        super.onPause();   // la WebView NON si mette in pausa: la musica continua
        inVista = false;
    }

    @Override
    protected void onDestroy() {
        h.removeCallbacksAndMessages(null);
        if (attiva == this) attiva = null;
        stopService(new Intent(this, ServizioRadio.class));
        if (servitore != null) servitore.ferma();
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}
