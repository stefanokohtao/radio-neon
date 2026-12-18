package app.radioneon;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/**
 * Il servitore locale della Radio Neon per il telefono: lo stesso lavoro di quello del Mac (main.swift), in Java.
 * Ascolta solo su 127.0.0.1 e dà alla pagina (radio.html): la pagina e i visual, l'elenco delle radio gratuite,
 * le impostazioni, lo stream di una radio dell'elenco (senza i titoli dentro l'audio) e il titolo in onda.
 * Non usa niente di Android: le prove lo fanno girare anche sul Mac.
 */
public final class Servitore {

    /** Da dove arrivano i file della pagina (sul telefono: le risorse dell'app; nelle prove: una cartella). */
    public interface Fonte {
        byte[] leggi(String nome) throws IOException;
    }

    private final Fonte fonte;
    private final File fileImpostazioni;
    private volatile Map<String, List<String>> stazioni = new HashMap<>();
    private ServerSocket ascolto;
    private volatile boolean acceso;
    public int porta;

    // l'ultimo problema dello stream (la pagina lo chiede quando l'audio si ferma)
    private volatile String errore = "";
    private volatile int erroreHttp = 0;

    // una sola radio alla volta: una richiesta nuova chiude quella di prima
    private final Object chiave = new Object();
    private Sintonia corrente;
    volatile int collegamenti = 0;   // collegamenti aperti verso le radio (per le prove)

    public Servitore(Fonte fonte, File fileImpostazioni) {
        this.fonte = fonte;
        this.fileImpostazioni = fileImpostazioni;
    }

    /** Legge l'elenco delle radio gratuite (all'avvio e dopo un aggiornamento dei contenuti). */
    @SuppressWarnings("unchecked")
    public void caricaStazioni() throws IOException {
        Map<String, Object> d = (Map<String, Object>) Json.leggi(new String(fonte.leggi("stazioni.json"), StandardCharsets.UTF_8));
        Map<String, List<String>> nuove = new HashMap<>();
        for (Object o : (List<Object>) d.get("stazioni")) {
            Map<String, Object> s = (Map<String, Object>) o;
            List<String> u = new ArrayList<>();
            for (Object x : (List<Object>) s.get("url")) u.add((String) x);
            nuove.put((String) s.get("id"), u);
        }
        stazioni = nuove;
    }

    public int avvia() throws IOException {
        caricaStazioni();
        ascolto = new ServerSocket();
        ascolto.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), 0), 50);
        porta = ascolto.getLocalPort();
        acceso = true;
        Thread t = new Thread(() -> {
            while (acceso) {
                try {
                    Socket s = ascolto.accept();
                    Thread c = new Thread(() -> cliente(s), "radio-cliente");
                    c.setDaemon(true);
                    c.start();
                } catch (IOException e) {
                    if (!acceso) return;
                }
            }
        }, "radio-servitore");
        t.setDaemon(true);
        t.start();
        return porta;
    }

    public void ferma() {
        acceso = false;
        try { if (ascolto != null) ascolto.close(); } catch (IOException ignored) { }
        synchronized (chiave) { if (corrente != null) corrente.chiudi(); corrente = null; }
    }

    // ------------------------------------------------------------------ una richiesta

    private static final class Richiesta {
        String metodo = "", percorso = "";
        final Map<String, String> query = new HashMap<>();
        final Map<String, String> intestazioni = new HashMap<>();
        byte[] corpo = new byte[0];
    }

    private void cliente(Socket s) {
        try {
            s.setSoTimeout(15000);
            InputStream in = s.getInputStream();
            OutputStream out = s.getOutputStream();
            Richiesta r = leggiRichiesta(in);
            if (r == null) { s.close(); return; }
            if (r.metodo.equals("GET") && r.percorso.equals("/stream")) {
                s.setSoTimeout(0);
                stream(r, s, out);
                return;
            }
            gestisci(r, out);
        } catch (Exception ignored) {
        } finally {
            try { s.close(); } catch (IOException ignored) { }
        }
    }

    private static String riga(InputStream in, int massimo) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        int c;
        while ((c = in.read()) != -1) {
            if (c == '\n') break;
            if (c != '\r') b.write(c);
            if (b.size() > massimo) throw new IOException("riga troppo lunga");
        }
        if (c == -1 && b.size() == 0) return null;
        return new String(b.toByteArray(), StandardCharsets.ISO_8859_1);
    }

    private static Richiesta leggiRichiesta(InputStream in) throws IOException {
        String prima = riga(in, 8192);
        if (prima == null) return null;
        String[] p = prima.split(" ");
        if (p.length < 2) return null;
        Richiesta r = new Richiesta();
        r.metodo = p[0];
        String u = p[1];
        int q = u.indexOf('?');
        r.percorso = q >= 0 ? u.substring(0, q) : u;
        if (q >= 0) {
            for (String coppia : u.substring(q + 1).split("&")) {
                int e = coppia.indexOf('=');
                if (e <= 0) continue;
                r.query.put(URLDecoder.decode(coppia.substring(0, e), "UTF-8"), URLDecoder.decode(coppia.substring(e + 1), "UTF-8"));
            }
        }
        for (int n = 0; n < 100; n++) {
            String h = riga(in, 8192);
            if (h == null || h.isEmpty()) break;
            int dp = h.indexOf(':');
            if (dp > 0) r.intestazioni.put(h.substring(0, dp).trim().toLowerCase(Locale.ROOT), h.substring(dp + 1).trim());
        }
        String cl = r.intestazioni.get("content-length");
        if (cl != null) {
            int n = Integer.parseInt(cl.trim());
            if (n < 0 || n > 65536) throw new IOException("corpo troppo grande");
            byte[] b = new byte[n];
            int letti = 0;
            while (letti < n) {
                int k = in.read(b, letti, n - letti);
                if (k < 0) break;
                letti += k;
            }
            r.corpo = b;
        }
        return r;
    }

    private static void rispondi(OutputStream out, int codice, String tipo, byte[] corpo) throws IOException {
        String stato = codice == 200 ? "OK" : codice == 404 ? "Not Found" : codice == 400 ? "Bad Request" : codice == 502 ? "Bad Gateway" : "Error";
        String testa = "HTTP/1.1 " + codice + " " + stato + "\r\nContent-Type: " + tipo + "\r\nContent-Length: " + corpo.length
                + "\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n";
        out.write(testa.getBytes(StandardCharsets.ISO_8859_1));
        out.write(corpo);
        out.flush();
    }

    private static void json(OutputStream out, int codice, Object v) throws IOException {
        rispondi(out, codice, "application/json; charset=utf-8", Json.scrivi(v).getBytes(StandardCharsets.UTF_8));
    }

    private static Map<String, Object> mappa(Object... kv) {
        Map<String, Object> m = new LinkedHashMap<>();
        for (int k = 0; k + 1 < kv.length; k += 2) m.put((String) kv[k], kv[k + 1]);
        return m;
    }

    private void gestisci(Richiesta r, OutputStream out) throws IOException {
        String chi = r.metodo + " " + r.percorso;
        if (chi.equals("GET /") || chi.equals("GET /radio.html")) {
            rispondi(out, 200, "text/html; charset=utf-8", fonte.leggi("radio.html"));
        } else if (r.metodo.equals("GET") && r.percorso.matches("/visual/[a-z]{1,30}\\.js")) {
            byte[] d;
            try { d = fonte.leggi("visual/" + r.percorso.substring(8)); } catch (IOException e) { d = null; }
            if (d == null) rispondi(out, 404, "text/plain", "non trovato".getBytes(StandardCharsets.UTF_8));
            else rispondi(out, 200, "text/javascript; charset=utf-8", d);
        } else if (chi.equals("GET /api/impostazioni")) {
            json(out, 200, Impostazioni.leggi(fileImpostazioni));
        } else if (chi.equals("POST /api/impostazioni")) {
            // l'intestazione obbligatoria blocca le pagine di altri siti (non possono mandarla senza permesso)
            Object j = null;
            try { j = Json.leggi(new String(r.corpo, StandardCharsets.UTF_8)); } catch (RuntimeException ignored) { }
            if (!"1".equals(r.intestazioni.get("x-radio-neon")) || !(j instanceof Map)) {
                json(out, 400, mappa("errore", "Richiesta non valida."));
                return;
            }
            @SuppressWarnings("unchecked") String e = Impostazioni.aggiorna(fileImpostazioni, (Map<String, Object>) j);
            if (e != null) json(out, 400, mappa("errore", e)); else json(out, 200, Impostazioni.leggi(fileImpostazioni));
        } else if (chi.equals("GET /api/errore")) {
            json(out, 200, mappa("codice", errore, "http", (double) erroreHttp));
        } else if (chi.equals("GET /api/ora")) {
            Sintonia s;
            synchronized (chiave) { s = corrente; }
            if (s == null) json(out, 200, mappa("nome", "", "stato", "spento", "titolo", "", "radio", "", "kbps", ""));
            else json(out, 200, mappa("nome", "g:" + s.id, "stato", s.stato, "titolo", s.titolo, "radio", s.nomeRadio, "kbps", s.kbps));
        } else if (chi.equals("GET /api/stazioni")) {
            rispondi(out, 200, "application/json; charset=utf-8", fonte.leggi("stazioni.json"));
        } else if (chi.equals("GET /api/video")) {
            // sul telefono non ci sono «i miei video»: la pagina non mostra quella sezione
            json(out, 200, mappa("video", new ArrayList<>(), "cartella", "", "telefono", true));
        } else if (r.metodo.equals("POST") && r.percorso.startsWith("/api/video/")) {
            json(out, 400, mappa("errore", "Sul telefono i video non ci sono."));
        } else if (chi.equals("GET /favicon.ico")) {
            rispondi(out, 404, "text/plain", new byte[0]);
        } else {
            rispondi(out, 404, "text/plain", "non trovato".getBytes(StandardCharsets.UTF_8));
        }
    }

    // ------------------------------------------------------------------ lo stream di una radio

    /** Un collegamento verso una radio: chi lo apre, il titolo in onda e i byte dei titoli da togliere dall'audio. */
    static final class Sintonia {
        final String id;
        volatile String titolo = "", nomeRadio = "", kbps = "", stato = "cerco";
        volatile boolean chiusa;
        final long inizio = System.currentTimeMillis();
        Socket verso;   // il collegamento con la radio

        int metaint, finoAMeta, metaRestanti;
        ByteArrayOutputStream metaBuf = new ByteArrayOutputStream();

        Sintonia(String id) { this.id = id; }

        void chiudi() {
            chiusa = true;
            try { if (verso != null) verso.close(); } catch (IOException ignored) { }
        }

        /** Toglie dall'audio i blocchi dei titoli (ICY) e legge il titolo. Restituisce quanti byte d'audio restano in `b`. */
        int togliMeta(byte[] b, int n) {
            if (metaint <= 0) return n;
            int scritti = 0, i = 0;
            while (i < n) {
                if (metaRestanti > 0) {
                    int k = Math.min(metaRestanti, n - i);
                    metaBuf.write(b, i, k);
                    i += k;
                    metaRestanti -= k;
                    if (metaRestanti == 0) { leggiTitolo(metaBuf.toByteArray()); metaBuf.reset(); finoAMeta = metaint; }
                } else if (finoAMeta > 0) {
                    int k = Math.min(finoAMeta, n - i);
                    System.arraycopy(b, i, b, scritti, k);
                    scritti += k;
                    i += k;
                    finoAMeta -= k;
                } else {
                    int lungo = (b[i] & 0xFF) * 16;
                    i++;
                    if (lungo == 0) finoAMeta = metaint; else metaRestanti = lungo;
                }
            }
            return scritti;
        }

        void leggiTitolo(byte[] d) {
            String latino = new String(d, StandardCharsets.ISO_8859_1);
            int a = latino.indexOf("StreamTitle='");
            if (a < 0) return;
            a += 13;
            int f = latino.indexOf("';", a);
            if (f < 0) { f = latino.indexOf('\0', a); if (f < 0) f = latino.length(); }
            byte[] pezzo = new byte[f - a];
            System.arraycopy(d, a, pezzo, 0, f - a);
            String t;
            try {   // UTF-8, se no Latin-1 delle radio vecchie
                t = StandardCharsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT)
                        .onUnmappableCharacter(CodingErrorAction.REPORT).decode(ByteBuffer.wrap(pezzo)).toString();
            } catch (CharacterCodingException e) {
                t = new String(pezzo, StandardCharsets.ISO_8859_1);
            }
            t = t.replace("\0", "").trim();
            titolo = t.length() > 300 ? t.substring(0, 300) : t;
        }
    }

    /** La risposta di una radio: codice, intestazioni (minuscole) e il collegamento da cui leggere l'audio. */
    private static final class Risposta {
        int codice;
        final Map<String, String> h = new HashMap<>();
        Socket socket;
        InputStream in;
    }

    private Risposta apri(Sintonia sin, String indirizzo, int salti) throws IOException {
        URI u = URI.create(indirizzo);
        String schema = u.getScheme() == null ? "" : u.getScheme().toLowerCase(Locale.ROOT);
        if (!schema.equals("http") && !schema.equals("https")) throw new IOException("schema");
        String host = u.getHost();
        if (host == null) throw new IOException("host");
        boolean sicuro = schema.equals("https");
        int porta = u.getPort() > 0 ? u.getPort() : (sicuro ? 443 : 80);
        String via = (u.getRawPath() == null || u.getRawPath().isEmpty() ? "/" : u.getRawPath()) + (u.getRawQuery() != null ? "?" + u.getRawQuery() : "");
        Socket s = new Socket();
        synchronized (chiave) { if (sin.chiusa) throw new IOException("chiusa"); sin.verso = s; }
        collegamenti++;
        s.connect(new InetSocketAddress(host, porta), 8000);
        s.setSoTimeout(15000);
        if (sicuro) {
            SSLSocket ss = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(s, host, porta, true);
            ss.startHandshake();
            if (!HttpsURLConnection.getDefaultHostnameVerifier().verify(host, ss.getSession())) { ss.close(); throw new IOException("certificato"); }
            s = ss;
            synchronized (chiave) { sin.verso = s; }
        }
        String hostIntest = host + (u.getPort() > 0 ? ":" + u.getPort() : "");
        String req = "GET " + via + " HTTP/1.0\r\nHost: " + hostIntest + "\r\nUser-Agent: RadioNeon/1.0\r\nIcy-MetaData: 1\r\nAccept: */*\r\nConnection: close\r\n\r\n";
        s.getOutputStream().write(req.getBytes(StandardCharsets.ISO_8859_1));
        s.getOutputStream().flush();
        InputStream in = new java.io.BufferedInputStream(s.getInputStream(), 16384);
        String prima = riga(in, 4096);
        if (prima == null) throw new IOException("nessuna risposta");
        Risposta r = new Risposta();
        String[] p = prima.split(" ");   // «HTTP/1.1 200 OK» oppure, i vecchi Shoutcast, «ICY 200 OK»
        if (p.length < 2 || !(p[0].startsWith("HTTP/") || p[0].equals("ICY"))) throw new IOException("risposta strana");
        r.codice = Integer.parseInt(p[1].trim());
        for (int n = 0; n < 200; n++) {
            String h = riga(in, 8192);
            if (h == null || h.isEmpty()) break;
            int dp = h.indexOf(':');
            if (dp > 0) r.h.put(h.substring(0, dp).trim().toLowerCase(Locale.ROOT), h.substring(dp + 1).trim());
        }
        if (r.codice >= 300 && r.codice < 400 && r.h.containsKey("location") && salti < 5) {
            s.close();
            return apri(sin, u.resolve(r.h.get("location")).toString(), salti + 1);
        }
        r.socket = s;
        r.in = in;
        return r;
    }

    private static String normalizza(String t) {
        if (t.contains("aac")) return "audio/aac";
        if (t.contains("mpeg") || t.contains("mp3")) return "audio/mpeg";
        if (t.contains("ogg")) return "audio/ogg";
        return t;
    }

    /** Formato dai primi byte: AAC se ci sono due blocchi ADTS di fila, altrimenti MP3 (come main.swift). */
    static String formato(byte[] b, int n) {
        for (int i = 0; i + 7 < n; i++) {
            if ((b[i] & 0xFF) == 0xFF && (b[i + 1] & 0xF6) == 0xF0) {
                int lungo = ((b[i + 3] & 0x03) << 11) | ((b[i + 4] & 0xFF) << 3) | ((b[i + 5] & 0xFF) >> 5);
                int j = i + lungo;
                if (lungo > 7 && j + 1 < n && (b[j] & 0xFF) == 0xFF && (b[j + 1] & 0xF6) == 0xF0) return "audio/aac";
            }
        }
        return "audio/mpeg";
    }

    private void imposta(String codice, int http) { errore = codice; erroreHttp = http; }

    private void stream(Richiesta r, Socket s, OutputStream out) throws IOException {
        String id = r.query.get("stazione");
        List<String> urls = id == null ? null : stazioni.get(id);
        if (urls == null || urls.isEmpty()) {   // la pagina può chiedere solo le radio dell'elenco
            imposta("canale-assente", 0);
            json(out, 404, mappa("errore", "canale-assente"));
            return;
        }
        Sintonia sin = new Sintonia(id);
        synchronized (chiave) {
            if (corrente != null) corrente.chiudi();
            corrente = sin;
        }
        Risposta ris = null;
        int ultimoHttp = 0;
        for (String u : urls) {
            if (sin.chiusa) return;
            try {
                Risposta x = apri(sin, u, 0);
                String t = x.h.getOrDefault("content-type", "").toLowerCase(Locale.ROOT);
                boolean audio = t.isEmpty() || t.startsWith("audio/") || t.startsWith("video/") || t.contains("octet-stream")
                        || t.contains("aac") || t.contains("mpeg") || t.contains("ogg");
                if (x.codice == 200 && audio) { ris = x; break; }
                ultimoHttp = x.codice == 200 ? 502 : x.codice;   // 502: risponde, ma non è audio
                x.socket.close();
            } catch (IOException | RuntimeException e) {
                if (sin.chiusa) return;
            }
        }
        if (ris == null) {
            String codice = ultimoHttp == 0 ? "rete" : ultimoHttp == 404 ? "canale-assente" : "servizio";
            imposta(codice, ultimoHttp);
            sin.stato = "spento";
            json(out, 502, mappa("errore", codice));
            return;
        }
        imposta("", 0);
        String t = ris.h.getOrDefault("content-type", "").toLowerCase(Locale.ROOT);
        try { sin.metaint = Integer.parseInt(ris.h.getOrDefault("icy-metaint", "0").trim()); } catch (NumberFormatException e) { sin.metaint = 0; }
        if (sin.metaint < 0 || sin.metaint > 1_000_000) sin.metaint = 0;
        sin.finoAMeta = sin.metaint;
        String nr = ris.h.getOrDefault("icy-name", "");
        sin.nomeRadio = nr.length() > 120 ? nr.substring(0, 120) : nr;
        String kb = ris.h.getOrDefault("icy-br", "");
        sin.kbps = kb.length() > 12 ? kb.substring(0, 12) : kb;
        sin.stato = "attivo";

        byte[] b = new byte[16384];
        InputStream in = ris.in;
        boolean scritto = false;
        try {
            // se la radio non dice il formato, lo si capisce dai primi byte d'audio
            ByteArrayOutputStream primi = new ByteArrayOutputStream();
            boolean daCapire = t.isEmpty() || t.contains("octet-stream");
            while (daCapire && primi.size() < 16384) {
                int n = in.read(b);
                if (n < 0) break;
                n = sin.togliMeta(b, n);
                primi.write(b, 0, n);
            }
            String tipo = daCapire ? formato(primi.toByteArray(), primi.size()) : normalizza(t);
            out.write(("HTTP/1.1 200 OK\r\nContent-Type: " + tipo + "\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n")
                    .getBytes(StandardCharsets.ISO_8859_1));
            out.write(primi.toByteArray());
            out.flush();
            scritto = true;
            while (!sin.chiusa) {
                int n;
                try { n = in.read(b); } catch (IOException e) { n = -1; }   // la radio è caduta
                if (n < 0) break;
                n = sin.togliMeta(b, n);
                if (n > 0) { out.write(b, 0, n); out.flush(); }   // se la pagina chiude (pausa, cambio radio) qui finisce
            }
            if (!sin.chiusa) imposta("interrotto", 0);   // la radio ha smesso di mandare
        } catch (IOException e) {
            if (!scritto && !sin.chiusa) imposta("interrotto", 0);
        } finally {
            try { ris.socket.close(); } catch (IOException ignored) { }
            synchronized (chiave) { if (corrente == sin) sin.stato = "spento"; }
        }
    }

    // ------------------------------------------------------------------ prove: java Servitore <cartella> <impostazioni.json>

    public static void main(String[] a) throws Exception {
        File cartella = new File(a[0]);
        Servitore s = new Servitore(nome -> Files.readAllBytes(new File(cartella, nome).toPath()), new File(a[1]));
        System.out.println("porta " + s.avvia());
        System.out.flush();
        while (true) Thread.sleep(60000);
    }
}
