package app.radioneon;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Le impostazioni della radio (volume, equalizzatore, preferiti, visual, colori): un file JSON nell'app, controllato come sul Mac. */
final class Impostazioni {
    private Impostazioni() { }

    @SuppressWarnings("unchecked")
    static synchronized Map<String, Object> leggi(File f) {
        try {
            Object o = Json.leggi(new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8));
            if (o instanceof Map) return (Map<String, Object>) o;
        } catch (IOException | RuntimeException ignored) { }
        return new LinkedHashMap<>();
    }

    private static void scrivi(File f, Map<String, Object> d) throws IOException {
        File tmp = new File(f.getPath() + ".tmp");
        try (FileOutputStream o = new FileOutputStream(tmp)) {
            o.write(Json.scrivi(d).getBytes(StandardCharsets.UTF_8));
        }
        if (!tmp.renameTo(f)) throw new IOException("non salvato");
    }

    private static Double numero(Object v, double min, double max) {
        if (!(v instanceof Double)) return null;
        double x = (Double) v;
        return !Double.isNaN(x) && !Double.isInfinite(x) && x >= min && x <= max ? x : null;
    }

    private static boolean nome(Object v, String forma) {
        return v instanceof String && ((String) v).matches(forma);
    }

    /** Unisce i valori nuovi dopo averli controllati. Restituisce un messaggio se qualcosa non va (e allora non salva niente). */
    @SuppressWarnings("unchecked")
    static synchronized String aggiorna(File f, Map<String, Object> nuovo) {
        Map<String, Object> d = leggi(f);
        for (Map.Entry<String, Object> e : nuovo.entrySet()) {
            String k = e.getKey();
            Object v = e.getValue();
            switch (k) {
                case "volume": {
                    Double x = numero(v, 0, 1);
                    if (x == null) return "Volume non valido.";
                    d.put(k, x);
                    break;
                }
                case "bilanciamento": {
                    Double x = numero(v, -1, 1);
                    if (x == null) return "Bilanciamento non valido.";
                    d.put(k, x);
                    break;
                }
                case "eq": {
                    if (!(v instanceof Map)) return "Equalizzatore non valido.";
                    Map<String, Object> q = (Map<String, Object>) v;
                    Object bande = q.get("bande");
                    if (!(bande instanceof List) || ((List<Object>) bande).size() != 10) return "Equalizzatore non valido.";
                    for (Object b : (List<Object>) bande) if (numero(b, -12, 12) == null) return "Equalizzatore non valido.";
                    if (numero(q.get("preamp"), -12, 12) == null || !(q.get("attivo") instanceof Boolean)) return "Equalizzatore non valido.";
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("bande", bande);
                    m.put("preamp", q.get("preamp"));
                    m.put("attivo", q.get("attivo"));
                    Object p = q.get("preset");
                    m.put("preset", p instanceof String && ((String) p).length() <= 40 ? p : "");
                    d.put(k, m);
                    break;
                }
                case "preferiti": {
                    if (!(v instanceof List) || ((List<Object>) v).size() > 200) return "Preferiti non validi.";
                    for (Object x : (List<Object>) v) if (!nome(x, "[a-z0-9_]{1,40}")) return "Preferiti non validi.";
                    d.put(k, v);
                    break;
                }
                case "visual":
                    if (!nome(v, "[a-z0-9-]{1,30}")) return "Visual non valido.";
                    d.put(k, v);
                    break;
                case "tema":
                    if (!nome(v, "[a-z0-9-]{1,20}")) return "Colori non validi.";
                    d.put(k, v);
                    break;
                case "videoEffetto":
                    if (!nome(v, "nessuno|battito|caleido")) return "Effetto non valido.";
                    d.put(k, v);
                    break;
                default:
                    break;   // tutto il resto si ignora
            }
        }
        try { scrivi(f, d); } catch (IOException e) { return "Non riesco a salvare."; }
        return null;
    }
}
