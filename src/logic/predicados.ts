// importo la clase Tarea desde src/models/Tarea
import { Tarea } from '../models/Tarea';

//función pura: recibe una instancia de Tarea, no usa bucles
// ni consola, y devuelve un booleano
export function esVencida(tarea: Tarea): boolean {
  // Lee la fecha de vencimiento usando el getter (tipo: Date | undefined).
  const fechaVencimiento = tarea.getFechaVencimiento();

  // Si la tarea no tiene fecha de vencimiento (undefined), no está vencida -> false.
  if (!fechaVencimiento) {
    return false;
  }

  // .getTime() convertimos la fecha a milisegundos y comparo con (Date.now()). 
  return fechaVencimiento.getTime() < Date.now();
}

export function esPendiente (tarea : Tarea) : boolean {
   const estado = tarea.getEstado(); //para saber el estado actual de la tarea por medio de su getter
    return estado === 'Pendiente'; 
}

export function esEnCurso (tarea: Tarea): boolean{
const estado = tarea.getEstado();
return estado === 'En Curso';
}

export function esTerminada (tarea: Tarea): boolean {
    const estado = tarea.getEstado();
    return estado === 'Terminada';
}

export function esPrioritaria(tarea: Tarea): boolean {
  const dificultad = tarea.getDificultad();
  return (dificultad === 'Dificil' || esVencida(tarea)) && !esTerminada(tarea);
}

