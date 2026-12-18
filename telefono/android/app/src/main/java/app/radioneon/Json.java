package app.radioneon;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Un lettore e scrittore JSON piccolo, senza librerie: così il servitore gira uguale sul telefono e sul Mac (prove).
 * Oggetti = LinkedHashMap, liste = ArrayList, numeri = Double, poi String, Boolean e null.
 */
final class Json {
    private final String s;
    private int i;

    private Json(String s) { this.s = s; }

    static Object leggi(String testo) {
        Json j = new Json(testo);
        j.spazi();
        Object v = j.valore(0);
        j.spazi();
        if (j.i != j.s.length()) throw new IllegalArgumentException("JSON: testo in più");
        return v;
    }

    private void spazi() {
        while (i < s.length() && " \t\r\n".indexOf(s.charAt(i)) >= 0) i++;
    }

    private char c() {
        if (i >= s.length()) throw new IllegalArgumentException("JSON: finito troppo presto");
        return s.charAt(i);
    }

    private Object valore(int fondo) {
        if (fondo > 40) throw new IllegalArgumentException("JSON: troppo annidato");
        char c = c();
        if (c == '{') {
            i++;
            Map<String, Object> m = new LinkedHashMap<>();
            spazi();
            if (c() == '}') { i++; return m; }
            while (true) {
                spazi();
                if (c() != '"') throw new IllegalArgumentException("JSON: chiave");
                String k = testo();
                spazi();
                if (c() != ':') throw new IllegalArgumentException("JSON: due punti");
                i++;
                spazi();
                m.put(k, valore(fondo + 1));
                spazi();
                if (c() == ',') { i++; continue; }
                if (c() == '}') { i++; return m; }
                throw new IllegalArgumentException("JSON: oggetto");
            }
        }
        if (c == '[') {
            i++;
            List<Object> l = new ArrayList<>();
            spazi();
            if (c() == ']') { i++; return l; }
            while (true) {
                spazi();
                l.add(valore(fondo + 1));
                spazi();
                if (c() == ',') { i++; continue; }
                if (c() == ']') { i++; return l; }
                throw new IllegalArgumentException("JSON: lista");
            }
        }
        if (c == '"') return testo();
        if (s.startsWith("true", i)) { i += 4; return Boolean.TRUE; }
        if (s.startsWith("false", i)) { i += 5; return Boolean.FALSE; }
        if (s.startsWith("null", i)) { i += 4; return null; }
        int a = i;
        while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
        if (a == i) throw new IllegalArgumentException("JSON: valore");
        double d = Double.parseDouble(s.substring(a, i));
        if (Double.isNaN(d) || Double.isInfinite(d)) throw new IllegalArgumentException("JSON: numero");
        return d;
    }

    private String testo() {
        i++;   // "
        StringBuilder b = new StringBuilder();
        while (true) {
            char c = c();
            i++;
            if (c == '"') return b.toString();
            if (c == '\\') {
                char e = c();
                i++;
                switch (e) {
                    case 'n': b.append('\n'); break;
                    case 't': b.append('\t'); break;
                    case 'r': b.append('\r'); break;
                    case 'b': b.append('\b'); break;
                    case 'f': b.append('\f'); break;
                    case 'u':
                        if (i + 4 > s.length()) throw new IllegalArgumentException("JSON: \\u");
                        b.append((char) Integer.parseInt(s.substring(i, i + 4), 16));
                        i += 4;
                        break;
                    default: b.append(e);
                }
            } else {
                b.append(c);
            }
        }
    }

    static String scrivi(Object v) {
        StringBuilder b = new StringBuilder();
        scrivi(b, v);
        return b.toString();
    }

    @SuppressWarnings("unchecked")
    private static void scrivi(StringBuilder b, Object v) {
        if (v == null) { b.append("null"); return; }
        if (v instanceof String) { testo(b, (String) v); return; }
        if (v instanceof Boolean) { b.append(v.toString()); return; }
        if (v instanceof Number) {
            double d = ((Number) v).doubleValue();
            if (d == Math.rint(d) && Math.abs(d) < 1e15) b.append((long) d); else b.append(d);
            return;
        }
        if (v instanceof Map) {
            b.append('{');
            boolean primo = true;
            for (Map.Entry<String, Object> e : ((Map<String, Object>) v).entrySet()) {
                if (!primo) b.append(',');
                primo = false;
                testo(b, e.getKey());
                b.append(':');
                scrivi(b, e.getValue());
            }
            b.append('}');
            return;
        }
        if (v instanceof List) {
            b.append('[');
            boolean primo = true;
            for (Object x : (List<Object>) v) {
                if (!primo) b.append(',');
                primo = false;
                scrivi(b, x);
            }
            b.append(']');
            return;
        }
        testo(b, v.toString());
    }

    private static void testo(StringBuilder b, String t) {
        b.append('"');
        for (int k = 0; k < t.length(); k++) {
            char c = t.charAt(k);
            switch (c) {
                case '"': b.append("\\\""); break;
                case '\\': b.append("\\\\"); break;
                case '\n': b.append("\\n"); break;
                case '\r': b.append("\\r"); break;
                case '\t': b.append("\\t"); break;
                default:
                    if (c < 0x20 || c == 0x2028 || c == 0x2029) b.append(String.format("\\u%04x", (int) c));
                    else b.append(c);
            }
        }
        b.append('"');
    }
}
