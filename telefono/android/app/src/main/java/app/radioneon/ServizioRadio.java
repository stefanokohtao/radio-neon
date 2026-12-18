package app.radioneon;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Tiene viva la radio a schermo spento (servizio «in primo piano» di tipo musica) e mostra l'avviso con i comandi,
 * anche sullo schermo bloccato. Ferma la radio quando si staccano le cuffie. Le telefonate e le altre app che suonano
 * le gestisce già la pagina (la WebView chiede da sola l'«attenzione audio» del telefono): qui NON va chiesta una seconda volta,
 * se no le due richieste si rubano il posto e la radio si ferma da sola (provato il 17/12/2026).
 */
public class ServizioRadio extends Service {
    static final String AGGIORNA = "app.radioneon.AGGIORNA";
    static final String ALTERNA = "app.radioneon.ALTERNA";
    static final String AVANTI = "app.radioneon.AVANTI";
    static final String CHIUDI = "app.radioneon.CHIUDI";
    private static final String CANALE = "radio";

    private String nome = "Radio Neon", brano = "";
    private boolean suona = true;
    private PowerManager.WakeLock sveglia;
    private WifiManager.WifiLock rete;
    private MediaSession sessione;
    private boolean ricevitore;

    private final BroadcastReceiver cuffie = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            if (suona) MainActivity.comando("ferma");   // cuffie staccate: non far partire la musica dall'altoparlante
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        NotificationManager nm = getSystemService(NotificationManager.class);
        NotificationChannel ch = new NotificationChannel(CANALE, "Radio in onda", NotificationManager.IMPORTANCE_LOW);
        ch.setDescription("La radio che suona e i suoi comandi");
        ch.setShowBadge(false);
        nm.createNotificationChannel(ch);

        PowerManager pm = getSystemService(PowerManager.class);
        sveglia = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "RadioNeon:musica");
        sveglia.setReferenceCounted(false);
        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (wm != null) {
            rete = wm.createWifiLock(Build.VERSION.SDK_INT >= 29 ? WifiManager.WIFI_MODE_FULL_HIGH_PERF : WifiManager.WIFI_MODE_FULL, "RadioNeon:rete");
            rete.setReferenceCounted(false);
        }

        sessione = new MediaSession(this, "RadioNeon");
        sessione.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { if (!suona) MainActivity.comando("alterna"); }
            @Override public void onPause() { if (suona) MainActivity.comando("ferma"); }
            @Override public void onStop() { if (suona) MainActivity.comando("ferma"); }
            @Override public void onSkipToNext() { MainActivity.comando("avanti"); }
            @Override public void onSkipToPrevious() { MainActivity.comando("indietro"); }
            @Override public void onCustomAction(String azione, android.os.Bundle extra) { if ("chiudi".equals(azione)) chiudi(); }
        });
        sessione.setActive(true);

        registerReceiver(cuffie, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
        ricevitore = true;
    }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        String az = i == null ? null : i.getAction();
        if (i != null && i.hasExtra("nome")) {
            nome = i.getStringExtra("nome");
            brano = i.getStringExtra("brano");
            suona = i.getBooleanExtra("suona", true);
        }
        if (ALTERNA.equals(az)) {
            MainActivity.comando(suona ? "ferma" : "alterna");
            suona = !suona;   // subito, per l'avviso; il controllo dell'app lo conferma poco dopo
        } else if (AVANTI.equals(az)) {
            MainActivity.comando("avanti");
        } else if (CHIUDI.equals(az)) {
            chiudi();
            return START_NOT_STICKY;
        }
        mostra();
        return START_NOT_STICKY;
    }

    /** ✕: ferma la radio e toglie l'avviso. */
    private void chiudi() {
        if (suona) MainActivity.comando("ferma");
        suona = false;
        MainActivity.servizioChiuso();
        stopForeground(true);
        stopSelf();
    }

    private PendingIntent azione(String az, int n) {
        return PendingIntent.getService(this, n, new Intent(this, ServizioRadio.class).setAction(az), PendingIntent.FLAG_IMMUTABLE);
    }

    private void mostra() {
        if (suona) {
            sveglia.acquire(6 * 60 * 60 * 1000L);   // al massimo 6 ore di fila; si rinnova a ogni cambio
            if (rete != null) rete.acquire();
        } else {
            if (sveglia.isHeld()) sveglia.release();
            if (rete != null && rete.isHeld()) rete.release();
        }
        String testo = brano == null || brano.isEmpty() || brano.equals("—") ? (suona ? "In onda" : "In pausa") : brano;
        sessione.setMetadata(new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, testo)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, nome)
                .putString(MediaMetadata.METADATA_KEY_ALBUM, "Radio Neon")
                .build());
        sessione.setPlaybackState(new PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE
                        | PlaybackState.ACTION_STOP | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS)
                // ✕ anche nei comandi musicali dei telefoni recenti (che mostrano solo i comandi del lettore)
                .addCustomAction(new PlaybackState.CustomAction.Builder("chiudi", "Chiudi", R.drawable.ic_chiudi).build())
                .setState(suona ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f)
                .build());

        PendingIntent apri = PendingIntent.getActivity(this, 0,
                new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT),
                PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(this, CANALE)
                .setSmallIcon(R.drawable.ic_avviso)
                .setContentTitle(nome)
                .setContentText(testo)
                .setSubText("Radio Neon")
                .setContentIntent(apri)
                .setOngoing(suona)
                .setShowWhen(false)
                .setColor(0xFF22F0FF)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setDeleteIntent(azione(CHIUDI, 4))
                .addAction(new Notification.Action.Builder(Icon.createWithResource(this, suona ? R.drawable.ic_pausa : R.drawable.ic_suona),
                        suona ? "Pausa" : "Ascolta", azione(ALTERNA, 1)).build())
                .addAction(new Notification.Action.Builder(Icon.createWithResource(this, R.drawable.ic_avanti), "Radio dopo", azione(AVANTI, 2)).build())
                .addAction(new Notification.Action.Builder(Icon.createWithResource(this, R.drawable.ic_chiudi), "Chiudi", azione(CHIUDI, 3)).build())
                .setStyle(new Notification.MediaStyle().setMediaSession(sessione.getSessionToken()).setShowActionsInCompactView(0, 1, 2))
                .build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(1, n);
    }

    @Override
    public void onDestroy() {
        if (sveglia != null && sveglia.isHeld()) sveglia.release();
        if (rete != null && rete.isHeld()) rete.release();
        if (sessione != null) { sessione.setActive(false); sessione.release(); }
        if (ricevitore) { unregisterReceiver(cuffie); ricevitore = false; }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) { return null; }
}
