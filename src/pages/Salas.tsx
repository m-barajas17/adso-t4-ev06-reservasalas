import { useCallback, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Heading } from "../components/Heading";
import { Remote } from "../components/Remote";
import { obtenerSala, obtenerSalas, registrarSala } from "../services/salas";
import type { Sala } from "../types";

export function Lista() {
  return (
    <>
      <Heading>Salas de estudio</Heading>
      <p className="subtitulo">
        Consulta la capacidad o registra una sala de práctica.
      </p>
      <Remote load={obtenerSalas}>
        {(salas) =>
          salas.length > 0 ? (
            <ul className="cuadricula">
              {salas.map((sala) => (
                <li key={sala.id}>
                  <article>
                    <h2>{sala.nombre}</h2>
                    <p>{sala.capacidad} cupos</p>
                    <Link to={`/salas/${sala.id}`}>
                      Ver detalle de {sala.nombre}
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status">
              Aún no hay salas.{" "}
              <Link to="/salas/nueva">Registra la primera</Link>.
            </p>
          )
        }
      </Remote>
    </>
  );
}

export function Detalle() {
  const { id = "" } = useParams();
  const load = useCallback(
    (signal: AbortSignal) => obtenerSala(id, signal),
    [id],
  );
  return (
    <>
      <Link to="/salas">Volver a las salas</Link>
      <Heading>Detalle de sala</Heading>
      <Remote key={id} load={load}>
        {(sala) => (
          <article className="panel">
            <h2>{sala.nombre}</h2>
            <p>Capacidad: {sala.capacidad} personas.</p>
          </article>
        )}
      </Remote>
    </>
  );
}

export function Formulario() {
  const nombreRef = useRef<HTMLInputElement>(null);
  const capacidadRef = useRef<HTMLInputElement>(null);
  const [errores, setErrores] = useState<{
    nombre?: string;
    capacidad?: string;
  }>({});
  const [estado, setEstado] = useState<"idle" | "saving" | "error">("idle");
  const [guardada, setGuardada] = useState<Sala>();
  const [mensaje, setMensaje] = useState("");

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (estado === "saving") return;
    const nombre = nombreRef.current?.value.trim() ?? "";
    const capacidad = capacidadRef.current?.valueAsNumber ?? NaN;
    const nombreInvalido = nombre.length < 2 || nombre.length > 60;
    const capacidadInvalida =
      !Number.isInteger(capacidad) || capacidad < 1 || capacidad > 100;
    setErrores({
      nombre: nombreInvalido ? "Escribe entre 2 y 60 caracteres." : undefined,
      capacidad: capacidadInvalida
        ? "Escribe un entero de 1 a 100."
        : undefined,
    });
    setGuardada(undefined);
    setEstado("idle");
    if (nombreInvalido || capacidadInvalida) {
      (nombreInvalido ? nombreRef : capacidadRef).current?.focus();
      return;
    }
    setEstado("saving");
    try {
      setGuardada(await registrarSala({ nombre, capacidad }));
      setEstado("idle");
    } catch (error) {
      setEstado("error");
      setMensaje(
        error instanceof Error ? error.message : "No se pudo guardar.",
      );
    }
  }

  return (
    <>
      <Heading>Registrar sala</Heading>
      <form className="panel" noValidate onSubmit={guardar}>
        <label htmlFor="nombre">Nombre</label>
        <input
          id="nombre"
          ref={nombreRef}
          required
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby="error-nombre"
        />
        <div id="error-nombre" className="error" aria-live="polite">
          {errores.nombre}
        </div>
        <label htmlFor="capacidad">Capacidad</label>
        <input
          id="capacidad"
          ref={capacidadRef}
          type="number"
          min="1"
          max="100"
          required
          aria-invalid={Boolean(errores.capacidad)}
          aria-describedby="error-capacidad"
        />
        <div id="error-capacidad" className="error" aria-live="polite">
          {errores.capacidad}
        </div>
        <div className="acciones">
          <button disabled={estado === "saving"}>
            {estado === "saving" ? "Guardando…" : "Guardar sala"}
          </button>
          <Link to="/salas">Volver</Link>
        </div>
        {estado === "error" && (
          <p role="alert" className="error">
            {mensaje}
          </p>
        )}
        {guardada && (
          <p role="status">
            Sala guardada.{" "}
            <Link to={`/salas/${guardada.id}`}>Ver {guardada.nombre}</Link>.
          </p>
        )}
      </form>
    </>
  );
}
