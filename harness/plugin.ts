import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

const root = process.cwd();

export default function aoc(): Plugin {
  return {
    name: "aoc",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? "").split("?")[0];
        if (url === "/api/days") {
          const days = readdirSync(join(root, "solutions"))
            .filter((f) => /^day\d{2}\.ts$/.test(f))
            .map((f) => f.slice(3, 5))
            .sort();
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify(days));
          return;
        }
        const m = /^\/api\/input\/(\d{2})$/.exec(url);
        if (m) {
          const file = join(root, "inputs", `day${m[1]}.txt`);
          res.setHeader("content-type", "text/plain");
          res.end(existsSync(file) ? readFileSync(file, "utf8") : "");
          return;
        }
        next();
      });
    },
    handleHotUpdate({ file, server }) {
      if (/\/(solutions|inputs|lib)\//.test(file)) {
        server.ws.send({ type: "custom", event: "aoc:change", data: { file } });
        return [];
      }
    },
  };
}
