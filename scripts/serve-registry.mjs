// Serves public/r on this computer, so apps here can install the kit before it is published.
// Run: npm run registry   Then in your app: npx shadcn@latest registry add @alterbyte=http://localhost:4321/r/{name}.json
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

const dir = path.resolve(import.meta.dirname, "../public/r");

export const serveRegistry = (port) => new Promise((resolve, reject) => {
  const server = createServer(async (req, res) => {
    const name = /^\/r\/([a-z0-9-]+)\.json$/.exec(req.url ?? "")?.[1];
    try {
      const body = await readFile(path.join(dir, `${name}.json`));
      res.writeHead(200, { "content-type": "application/json" }).end(body);
    } catch {
      res.writeHead(404).end("Not found");
    }
  });
  server.on("error", reject).listen(port, "127.0.0.1", () => resolve(server));
});

if (process.argv[1] === import.meta.filename) {
  const server = await serveRegistry(Number(process.env.PORT ?? 4321));
  console.log(`Registry on http://localhost:${server.address().port}/r/{name}.json   Stop with Ctrl+C`);
}
