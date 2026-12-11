import { Tarea } from '../models/Tarea';

export const ContarTotalTareas = (tareas: Tarea[]): number => tareas.length;

//conteo y porcentaje por estado, reduce y map
export const contarPorEstado = (tareas: Tarea[]): Record<string, number> => { //tarea es el parametro
  return tareas.reduce((acumulador, tarea) => { //reduce recorre tareas para crear un valor, para eso usa un acumulador, y tarea es un unico elemento del arreglo
    const estado = tarea.getEstado(); // estado -> variable local, luego llamo al getter de la tarea para saber su estado
    acumulador[estado] = (acumulador[estado] ?? 0) + 1; //actualiza el numero dentro de estado
    return acumulador; 
  }, {} as Record<string, number>);
};

export const calcularPorcentajesPorEstado = (tareas: Tarea[]) => {
  const total = tareas.length;
  const conteo = contarPorEstado(tareas); //el conteo es para saber cuantas tareas hay por cada estado

  return Object.entries(conteo).map(([estado, cantidad]) => ({ 
    estado,
    cantidad,
    porcentaje: total === 0 ? 0 : Math.round((cantidad / total) * 100),
  }));
};

export const contarPorDificultad = (tareas: Tarea[]): Record<string, number> => {
  return tareas.reduce((acumulador, tarea) => {
    const dificultad = tarea.getDificultadDecorada();
    acumulador[dificultad] = (acumulador[dificultad] ?? 0) + 1;
    return acumulador;
  }, {} as Record<string, number>);
};

export const obtenerTareasRelacionadas = (
  tareaBase: Tarea,
  tareas: Tarea[]
): Tarea[] => {
  const palabrasClave = tareaBase
    .getTitulo()
    .toLowerCase()
    .split(/\s+/)
    .map((palabra) => palabra.trim())
    .filter((palabra) => palabra.length > 2);

  if (palabrasClave.length === 0) {
    return [];
  }

  return tareas.filter((otraTarea) => {
    if (otraTarea === tareaBase) {
      return false;
    }

    const tituloNormalizado = otraTarea.getTitulo().toLowerCase();
    return palabrasClave.some((palabra) => tituloNormalizado.includes(palabra));
  });
};