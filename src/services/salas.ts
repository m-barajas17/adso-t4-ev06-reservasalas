import type { NuevaSala, Sala } from "../types";
import { post, request } from "./http";

export function obtenerSalas(signal: AbortSignal) {
  const escenario = new URLSearchParams(location.search).get("escenario") ?? "";
  return request<Sala[]>(
    `/api/salas?escenario=${encodeURIComponent(escenario)}`,
    { signal },
  );
}

export function obtenerSala(id: string, signal: AbortSignal) {
  return request<Sala>(`/api/salas/${encodeURIComponent(id)}`, { signal });
}

export function registrarSala(datos: NuevaSala) {
  return post<Sala>("/api/salas", datos);
}
