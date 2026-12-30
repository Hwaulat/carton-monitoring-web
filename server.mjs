import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

const host = "127.0.0.1";
const port = Number(process.env.PORT ?? 3000);
const index = new URL("./index.html", import.meta.url);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("PORT harus berupa angka dari 1 sampai 65535.");
  process.exit(1);
}

const server = createServer(async (request, response) => {
  const pathname = request.url.split("?", 1)[0];

  if (pathname !== "/" && pathname !== "/index.html") {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Halaman tidak ditemukan.");
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }

  try {
    const page = await readFile(index);
    response.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": page.length,
      "Cache-Control": "no-store",
    });
    response.end(request.method === "HEAD" ? undefined : page);
  } catch (error) {
    console.error("Gagal membaca index.html.", error.message);
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Prototipe tidak dapat dimuat.");
  }
});

server.on("error", (error) => {
  console.error("Gagal menjalankan server lokal.", error.message);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`Carton Monitoring tersedia di http://${host}:${port}`);
});
