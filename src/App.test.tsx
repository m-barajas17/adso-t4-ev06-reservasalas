import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const sala = { id: 1, nombre: "Sala Andina", capacidad: 8 };
function open(path = "/salas") {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ReservaSalas", () => {
  it("muestra carga, lista y detalle", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(Response.json([sala]))
        .mockResolvedValueOnce(Response.json(sala)),
    );
    open();
    expect(screen.getByText("Cargando…")).toBeTruthy();
    fireEvent.click(
      await screen.findByRole("link", { name: "Ver detalle de Sala Andina" }),
    );
    expect(await screen.findByText("Capacidad: 8 personas.")).toBeTruthy();
  });
  it("muestra lista vacía", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json([])));
    open();
    expect(await screen.findByText("Registra la primera")).toBeTruthy();
  });
  it("recupera la lista después de un HTTP 500", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(Response.json([sala]));
    vi.stubGlobal("fetch", fetcher);
    open();
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(
      await screen.findByRole("heading", { name: sala.nombre }),
    ).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("bloquea formulario inválido y guarda la entrada válida", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(Response.json(sala, { status: 201 }));
    vi.stubGlobal("fetch", fetcher);
    open("/salas/nueva");
    const guardar = screen.getByRole("button", { name: "Guardar sala" });
    fireEvent.click(guardar);
    expect(screen.getByText("Escribe un entero de 1 a 100.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("Nombre"));
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: " Sala Andina " },
    });
    fireEvent.change(screen.getByLabelText("Capacidad"), {
      target: { value: 8 },
    });
    fireEvent.click(guardar);
    expect(await screen.findByText("Ver Sala Andina")).toBeTruthy();
    expect(fetcher).toHaveBeenCalledWith(
      "/api/salas",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ nombre: "Sala Andina", capacidad: 8 }),
      }),
    );
  });
  it("conserva la entrada si el servicio rechaza el guardado", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(new Response(null, { status: 409 })),
    );
    open("/salas/nueva");
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Sala Andina" },
    });
    fireEvent.change(screen.getByLabelText("Capacidad"), {
      target: { value: 8 },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar sala" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect((screen.getByLabelText("Nombre") as HTMLInputElement).value).toBe(
      "Sala Andina",
    );
  });
});
