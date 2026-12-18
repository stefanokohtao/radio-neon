package app.radioneon;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Map;

/**
 * Aggiornamenti della Radio Neon senza reinstallare l'app (17/12/2026, richiesta dell'utente).
 * La pagina, i visual e l'elenco delle radio stanno anche online, con un «manifesto» firmato:
 *   manifesto.json  {"versione": n, "apk": versionCode, "file": {"radio.html": "<sha256>", "visual/x.js": "…", "stazioni.json": "…"}}
 *   manifesto.sig   firma RSA-SHA256 del manifesto, fatta sul Mac con la chiave in ~/.config/radio-neon (mai online)
 *   <n>/<nome>      i file della versione n
 * Si scarica solo se la firma è giusta (la chiave pubblica è dentro l'app), la versione è più nuova di quella che c'è,
 * ogni nome è uno di quelli permessi e ogni file ha l'impronta scritta nel manifesto. Se qualcosa non torna, resta tutto com'era.
 * I file nuovi vanno in <dati>/contenuti/<n>/ e diventano quelli buoni solo a fine scaricamento (attuale.txt).
 * Non usa niente di Android: le prove lo fanno girare anche sul Mac.
 */
public final class Aggiornatore {

    private static final int MASSIMO_FILE = 8 * 1024 * 1024;
    private static final int MASSIMO_FILE_N = 200;

    private final File dati;              // <dati>/contenuti
    private final Servitore.Fonte base;   // i file dentro l'app
    private final String indirizzo;       // finisce con «/»
    private final PublicKey chiave;

    /** Esito dell'ultimo controllo. */
    public volatile int apkOnline = 0;

    public Aggiornatore(File dati, Servitore.Fonte base, String indirizzo, byte[] chiavePubblicaDer) throws Exception {
        this.dati = new File(dati, "contenuti");
        this.base = base;
        this.indirizzo = indirizzo.endsWith("/") ? indirizzo : indirizzo + "/";
        this.chiave = KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(chiavePubblicaDer));
    }

    static boolean nomeBuono(String n) {
        return n.equals("radio.html") || n.equals("stazioni.json") || n.matches("visual/[a-z]{1,30}\\.js");
    }

    private File attuale() {
        try {
            String v = new String(Files.readAllBytes(new File(dati, "attuale.txt").toPath()), StandardCharsets.UTF_8).trim();
            if (!v.matches("[0-9]{1,12}")) return null;
            File d = new File(dati, v);
            return d.isDirectory() ? d : null;
        } catch (IOException e) {
            return null;
        }
    }

    private long versioneBase() {
        try {
            return Long.parseLong(new String(base.leggi("versione.txt"), StandardCharsets.UTF_8).trim());
        } catch (Exception e) {
            return 0;
        }
    }

    /** La versione dei file che la pagina usa adesso. */
    public long versione() {
        File a = attuale();
        long v = a == null ? 0 : Long.parseLong(a.getName());
        return Math.max(v, versioneBase());
    }

    /** I file della pagina: quelli scaricati se sono più nuovi di quelli dell'app, se no quelli dell'app. */
    public Servitore.Fonte fonte() {
        return nome -> {
            File a = attuale();
            if (a != null && Long.parseLong(a.getName()) > versioneBase() && nomeBuono(nome)) {
                File f = new File(a, nome);
                if (f.isFile()) return Files.readAllBytes(f.toPath());
            }
            return base.leggi(nome);
        };
    }

    private static byte[] scarica(String u, int massimo) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setInstanceFollowRedirects(false);
        c.setUseCaches(false);
        c.setRequestProperty("Cache-Control", "no-cache");
        try {
            if (c.getResponseCode() != 200) throw new IOException("risposta " + c.getResponseCode() + " per " + u);
            try (InputStream in = c.getInputStream()) {
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) {
                    o.write(b, 0, n);
                    if (o.size() > massimo) throw new IOException("file troppo grande: " + u);
                }
                return o.toByteArray();
            }
        } finally {
            c.disconnect();
        }
    }

    static String impronta(byte[] d) throws Exception {
        byte[] h = MessageDigest.getInstance("SHA-256").digest(d);
        StringBuilder s = new StringBuilder();
        for (byte x : h) s.append(String.format("%02x", x & 0xff));
        return s.toString();
    }

    private static void cancella(File f) {
        File[] dentro = f.listFiles();
        if (dentro != null) for (File x : dentro) cancella(x);
        //noinspection ResultOfMethodCallIgnored
        f.delete();
    }

    /**
     * Guarda online se c'è qualcosa di nuovo e, se c'è, lo scarica.
     * @return true se ora ci sono file nuovi per la pagina (da ricaricare)
     */
    @SuppressWarnings("unchecked")
    public boolean controlla() throws Exception {
        byte[] m = scarica(indirizzo + "manifesto.json", 256 * 1024);
        byte[] firma = Base64.getMimeDecoder().decode(new String(scarica(indirizzo + "manifesto.sig", 8192), StandardCharsets.US_ASCII).trim());
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initVerify(chiave);
        s.update(m);
        if (!s.verify(firma)) throw new SecurityException("firma del manifesto sbagliata");

        Map<String, Object> man = (Map<String, Object>) Json.leggi(new String(m, StandardCharsets.UTF_8));
        Object apk = man.get("apk");
        if (apk instanceof Number) apkOnline = ((Number) apk).intValue();
        long v = ((Number) man.get("versione")).longValue();
        if (v <= versione() || v > 999999999999L) return false;
        Map<String, Object> file = (Map<String, Object>) man.get("file");
        if (file == null || file.isEmpty() || file.size() > MASSIMO_FILE_N || !file.containsKey("radio.html") || !file.containsKey("stazioni.json"))
            throw new SecurityException("manifesto incompleto");
        for (String n : file.keySet()) if (!nomeBuono(n)) throw new SecurityException("nome non permesso: " + n);

        File prova = new File(dati, "scarico-" + v);
        cancella(prova);
        if (!new File(prova, "visual").mkdirs()) throw new IOException("non posso creare " + prova);
        try {
            for (Map.Entry<String, Object> e : file.entrySet()) {
                byte[] d = scarica(indirizzo + v + "/" + e.getKey(), MASSIMO_FILE);
                if (!impronta(d).equals(e.getValue())) throw new SecurityException("impronta sbagliata: " + e.getKey());
                try (FileOutputStream o = new FileOutputStream(new File(prova, e.getKey()))) { o.write(d); }
            }
            File fatta = new File(dati, Long.toString(v));
            cancella(fatta);
            if (!prova.renameTo(fatta)) throw new IOException("non posso rinominare " + prova);
            File t = new File(dati, "attuale.tmp");
            try (FileOutputStream o = new FileOutputStream(t)) { o.write(Long.toString(v).getBytes(StandardCharsets.UTF_8)); }
            if (!t.renameTo(new File(dati, "attuale.txt"))) throw new IOException("non posso scrivere attuale.txt");
        } finally {
            cancella(prova);
        }
        // le versioni vecchie non servono più
        File[] tutte = dati.listFiles();
        if (tutte != null) for (File f : tutte) if (f.isDirectory() && !f.getName().equals(Long.toString(v))) cancella(f);
        return true;
    }

    /** Per le prove sul Mac: java app.radioneon.Aggiornatore <cartella sito dell'app> <dati> <indirizzo> <chiave.der> */
    public static void main(String[] a) throws Exception {
        File sito = new File(a[0]);
        Aggiornatore ag = new Aggiornatore(new File(a[1]), nome -> Files.readAllBytes(new File(sito, nome).toPath()), a[2],
                Files.readAllBytes(new File(a[3]).toPath()));
        String esito;
        try {
            esito = ag.controlla() ? "nuovo" : "uguale";
        } catch (Exception e) {
            esito = "rifiutato: " + e.getMessage();
        }
        byte[] pagina = ag.fonte().leggi("radio.html");
        System.out.println(esito + "|versione=" + ag.versione() + "|apk=" + ag.apkOnline + "|pagina=" + impronta(pagina));
    }
}
