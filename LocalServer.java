import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Tiny local web server for the HW8 static web app.
 * Run this class as a Java Application in Eclipse, then visit localhost:8765.
 * No extra frameworks, installations or payment APIs are necessary.
 */
public class LocalServer {
    public static void main(String[] args) throws Exception {
        Path webRoot = Paths.get(System.getProperty("user.dir"), "web").toAbsolutePath().normalize();
        if (!Files.isDirectory(webRoot)) {
            throw new IOException("Cannot find the 'web' folder at: " + webRoot +
                    "\nRun LocalServer with the Eclipse project as its working directory.");
        }
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 8765), 0);
        server.createContext("/", exchange -> serve(exchange, webRoot));
        server.start();
        System.out.println("==============================================");
        System.out.println(" PayOps AI Operations Assistant - DEMO");
        System.out.println(" Open this URL: http://localhost:8765/");
        System.out.println(" Press the red Stop button in Eclipse to exit.");
        System.out.println("==============================================");
    }

    private static void serve(HttpExchange exchange, Path webRoot) throws IOException {
        try {
            String requestPath = exchange.getRequestURI().getPath();
            if (requestPath.equals("/")) requestPath = "/index.html";
            Path target = webRoot.resolve(requestPath.substring(1)).normalize();
            if (!target.startsWith(webRoot) || !Files.isRegularFile(target)) {
                respond(exchange, 404, "text/plain; charset=utf-8", "File not found".getBytes());
                return;
            }
            String contentType = "application/octet-stream";
            if (requestPath.endsWith(".html")) contentType = "text/html; charset=utf-8";
            else if (requestPath.endsWith(".css")) contentType = "text/css; charset=utf-8";
            else if (requestPath.endsWith(".js")) contentType = "text/javascript; charset=utf-8";
            else if (requestPath.endsWith(".svg")) contentType = "image/svg+xml";
            respond(exchange, 200, contentType, Files.readAllBytes(target));
        } finally {
            exchange.close();
        }
    }
    private static void respond(HttpExchange exchange, int code, String contentType, byte[] bytes) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(code, bytes.length);
        try (var out = exchange.getResponseBody()) { out.write(bytes); }
    }
}
