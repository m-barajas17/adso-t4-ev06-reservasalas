export type Sala = { id: number; nombre: string; capacidad: number };
export type NuevaSala = Omit<Sala, "id">;
