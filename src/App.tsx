import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Lista, Detalle, Formulario } from "./pages/Salas";

export function App() {
  return (
    <>
      <nav aria-label="Navegación principal">
        <div className="marco">
          <Link className="marca" to="/salas">
            ReservaSalas
          </Link>
          <Link to="/salas/nueva">Registrar sala</Link>
        </div>
      </nav>
      <main className="marco" id="contenido">
        <Routes>
          <Route path="/" element={<Navigate to="/salas" replace />} />
          <Route path="/salas" element={<Lista />} />
          <Route path="/salas/nueva" element={<Formulario />} />
          <Route path="/salas/:id" element={<Detalle />} />
          <Route
            path="*"
            element={
              <p>
                Ruta no encontrada. <Link to="/salas">Ir a salas</Link>
              </p>
            }
          />
        </Routes>
      </main>
    </>
  );
}
