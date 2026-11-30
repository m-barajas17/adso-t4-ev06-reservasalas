import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import type { Sala } from "./src/types";

function json(response: ServerResponse, status: number, data: unknown) {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(data));
}

async function body(
  request: IncomingMessage,
): Promise<Record<string, unknown>> {
  let content = "";
  for await (const chunk of request) {
    content += String(chunk);
    if (content.length > 4096) throw new Error("Cuerpo demasiado grande");
  }
  const value: unknown = JSON.parse(content);
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new Error("Se esperaba un objeto");
  return value as Record<string, unknown>;
}

export function mockApi(): Plugin {
  const salas: Sala[] = [
    { id: 1, nombre: "Sala Andina", capacidad: 8 },
    { id: 2, nombre: "Sala Pacífica", capacidad: 16 },
  ];
  const middleware = (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (!url.pathname.startsWith("/api/")) {
      next();
      return;
    }
    void (async () => {
      await new Promise((resolve) => setTimeout(resolve, 160));
      const { pathname } = url;
      const scenario = url.searchParams.get("escenario");
      if (pathname === "/api/salas" && req.method === "GET") {
        if (scenario === "error")
          return json(res, 500, { error: "Fallo simulado" });
        return json(res, 200, scenario === "vacio" ? [] : salas);
      }
      if (pathname === "/api/salas" && req.method === "POST") {
        const data = await body(req);
        const nombre =
          typeof data.nombre === "string" ? data.nombre.trim() : "";
        const capacidad = data.capacidad;
        if (
          nombre.length < 2 ||
          nombre.length > 60 ||
          typeof capacidad !== "number" ||
          !Number.isInteger(capacidad) ||
          capacidad < 1 ||
          capacidad > 100
        )
          return json(res, 400, { error: "Datos inválidos" });
        if (salas.some((s) => s.nombre.toLowerCase() === nombre.toLowerCase()))
          return json(res, 409, { error: "Nombre duplicado" });
        const sala = { id: salas.length + 1, nombre, capacidad };
        salas.push(sala);
        return json(res, 201, sala);
      }
      if (pathname.startsWith("/api/salas/") && req.method === "GET") {
        const id = pathname.split("/").at(-1);
        const sala = salas.find((item) => String(item.id) === id);
        return json(
          res,
          sala ? 200 : 404,
          sala ?? { error: "Sala no encontrada" },
        );
      }
      json(res, 404, { error: "Ruta no encontrada" });
    })().catch(() => json(res, 400, { error: "Solicitud inválida" }));
  };
  return {
    name: "api-local-demostracion",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
