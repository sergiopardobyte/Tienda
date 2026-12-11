import java.util.Locale;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

class Cotizacion {

    static final double IVA = 0.15;

    static double porcentajeDescuento(double subtotal) {
        if (subtotal >= 100) {
            return 0.10;
        } else if (subtotal >= 50) {
            return 0.05;
        } else {
            return 0;
        }
    }

    static double redondear(double valor) {
        return Math.round(valor * 100) / 100.0;
    }

    static String cotizar(double subtotal) {
        double porcentaje = porcentajeDescuento(subtotal);
        double descuento = redondear(subtotal * porcentaje);
        double base = subtotal - descuento;
        double iva = redondear(base * IVA);
        double total = redondear(base + iva);
        return String.format(Locale.US,
            "{\"subtotal\": %.2f, \"porcentaje\": %d, \"descuento\": %.2f, \"iva\": %.2f, \"total\": %.2f}",
            subtotal, Math.round(porcentaje * 100), descuento, iva, total);
    }

    public static void main(String[] args) throws Exception {
        // ===== En internet, Render dice el puerto en la variable PORT =====
        int puerto = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
        HttpServer servidor = HttpServer.create(new InetSocketAddress(puerto), 0);

        servidor.createContext("/api/cotizacion", intercambio -> {
            String consulta = intercambio.getRequestURI().getQuery();
            double subtotal = Double.parseDouble(consulta.split("=")[1]);

            byte[] respuesta = cotizar(subtotal).getBytes(StandardCharsets.UTF_8);
            intercambio.getResponseHeaders().add("Content-Type", "application/json");
            intercambio.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            intercambio.sendResponseHeaders(200, respuesta.length);
            intercambio.getResponseBody().write(respuesta);
            intercambio.close();
        });

        servidor.start();
        System.out.println("Servidor listo en el puerto " + puerto);
    }
}