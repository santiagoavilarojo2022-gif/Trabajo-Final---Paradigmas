import { Tarea } from '../models/Tarea';
export type EstrategiaOrden = (tareas: Tarea[]) => Tarea[];

export const ordenarPorTituloAsc: EstrategiaOrden = (tareas: Tarea[]): Tarea[] => {
  return [...tareas].sort((a, b) => //creo un arreglo nuevo con los mismos datos para ordenarlo y no cambiar el arreglo original
    a.getTitulo().localeCompare(b.getTitulo())
  );
};

export const ordenarPorVencimientoAsc: EstrategiaOrden = (tareas: Tarea[]): Tarea[] => {
return [...tareas].sort((a, b) => {
    const fechaA = a.getFechaVencimiento(); //guardo las fechas en variables locales
    const fechaB = b.getFechaVencimiento();
    
     if (!fechaA && !fechaB) return 0; //si tanto a como b no tienen fecha. (undefined)
     //las tareas sin fechavencimiento se quedan en el fondo del arreglo
     if (!fechaA) return 1; //a no tiene fecha, b si, devuelve 1 entonces a va despues de b y a se va moviendo hacia el fondo de la tabla
     if (!fechaB) return -1; //b no tiene fecha, a si, devuelve -1 o sea que a va antes de b, b se mueve al fondo
     
     return fechaA.getTime() - fechaB.getTime();
     //uso gettime -> devuelve el timestamp numerico
     //si a vence antes que b la resta da negativo
     //si b vence antes que a, da positivo
}); 
};

export const ordenarPorCreacionAsc: EstrategiaOrden = (tareas: Tarea[]): Tarea[] => {
  return [...tareas].sort((a, b) => {
     const creacionA = a.getFechaCreacion().getTime();
    const creacionB = b.getFechaCreacion().getTime();
    //sigue la misma logica que ordenarporvencimiento
    return creacionA - creacionB;
  });
};

const DificultadNumerica: Record<string, number> = {
  '⭐': 1,
  '⭐⭐': 2,
  '⭐⭐⭐': 3,
};

export const ordenarPorDificultad: EstrategiaOrden = (tareas: Tarea[]): Tarea[] => {
  return [...tareas].sort((a, b) => {
    const pesoA = DificultadNumerica[a.getDificultadDecorada()] ?? 0;
    const pesoB = DificultadNumerica[b.getDificultadDecorada()] ?? 0;

    return pesoA - pesoB;
  });
};