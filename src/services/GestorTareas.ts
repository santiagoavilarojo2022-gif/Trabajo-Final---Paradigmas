// POO + Estructurada + Funcional (Persistencia, CRUD lógico y consultas inmutables)
import * as fs from 'node:fs';
import * as path from 'path';
import { Tarea, TareaJSON } from '../models/Tarea';
import { Estado, Dificultad } from '../types';
import {
    esVencida,
    esPendiente,
    esEnCurso,
    esTerminada,
    esPrioritaria
} from '../logic/predicados';
import { EstrategiaOrden } from '../utils/ordenamiento';

export interface DatosActualizacionTarea {
    titulo?: string;
    descripcion?: string;
    estado?: Estado;
    dificultad?: Dificultad;
    fechaVencimiento?: Date | undefined;
}

export class GestorTareas {
    private tareas: Tarea[] = [];
    private readonly rutaArchivo: string;

    constructor(rutaArchivo: string = path.resolve(process.cwd(), 'tareas.json')) {
        this.rutaArchivo = rutaArchivo;
        this.cargarDesdeArchivo();
    }

    // US #5: Persistencia síncrona en ./tareas.json

    public cargarDesdeArchivo(): void {
        try {
            if (!fs.existsSync(this.rutaArchivo)) {
                this.tareas = [];
                this.guardarEnArchivo();
                return;
            }

            const contenido = fs.readFileSync(this.rutaArchivo, 'utf-8').trim();
            if (!contenido) {
                this.tareas = [];
                return;
            }

            const datosParseados: TareaJSON[] = JSON.parse(contenido);
            if (!Array.isArray(datosParseados)) {
                throw new Error('El formato de tareas.json no es un arreglo válido.');
            }

            this.tareas = datosParseados.map((item) => Tarea.fromJSON(item));
        } catch (error) {
            const mensaje = error instanceof Error ? error.message : String(error);
            throw new Error(`Error al cargar tareas desde ${this.rutaArchivo}: ${mensaje}`);
        }
    }

    public guardarEnArchivo(): void {
        try {
            const datosSerializados: TareaJSON[] = this.tareas.map((tarea) => tarea.toJSON());
            const jsonFormateado = JSON.stringify(datosSerializados, null, 2);
            fs.writeFileSync(this.rutaArchivo, jsonFormateado, 'utf-8');
        } catch (error) {
            const mensaje = error instanceof Error ? error.message : String(error);
            throw new Error(`Error al guardar tareas en ${this.rutaArchivo}: ${mensaje}`);
        }
    }

    // US #5: Operaciones CRUD lógico

    public agregarTarea(tarea: Tarea): void {
        const existe = this.tareas.some((t) => t.getID() === tarea.getID());
        if (existe) {
            throw new Error(`Ya existe una tarea registrada con el ID ${tarea.getID()}.`);
        }

        this.tareas.push(tarea);
        this.guardarEnArchivo();
    }

    public obtenerTareasActivas(): Tarea[] {
        return [...this.tareas].filter((tarea) => !tarea.isEliminada());
    }

    public obtenerTareasPorId(id: string): Tarea | undefined {
        const idLimpio = id.trim();
        return this.tareas.find((tarea) => tarea.getID() === idLimpio && !tarea.isEliminada());
    }

    public actualizarTarea(id: string, cambios: DatosActualizacionTarea): boolean {
        const tarea = this.obtenerTareasPorId(id);
        if (!tarea) {
            return false;
        }

        if (cambios.titulo !== undefined) {
            tarea.setTitulo(cambios.titulo);
        }
        if (cambios.descripcion !== undefined) {
            tarea.setDescripcion(cambios.descripcion);
        }
        if (cambios.estado !== undefined) {
            tarea.setEstado(cambios.estado);
        }
        if (cambios.dificultad !== undefined) {
            tarea.setDificultad(cambios.dificultad);
        }
        if ('fechaVencimiento' in cambios) {
            tarea.setFechaVencimiento(cambios.fechaVencimiento);
        }

        this.guardarEnArchivo();
        return true;
    }

    public eliminarTarea(id: string): boolean {
        const tarea = this.obtenerTareasPorId(id);
        if (!tarea) {
            return false;
        }

        tarea.eliminar();
        this.guardarEnArchivo();
        return true;
    }

    // US #7: Consultas avanzadas y ordenamiento inmutable

    public filtrarPorEstado(estado: Estado): Tarea[] {
        const predicadosPorEstado: Record<Estado, (tarea: Tarea) => boolean> = {
            'Pendiente': esPendiente,
            'En Curso': esEnCurso,
            'Terminada': esTerminada,
            'Cancelada': (tarea: Tarea) => tarea.getEstado() === 'Cancelada'
        };

        return [...this.tareas]
            .filter((tarea) => !tarea.isEliminada())
            .filter(predicadosPorEstado[estado]);
    }

    public buscarPorTitulo(termino: string): Tarea[] {
        const consulta = termino.trim().toLowerCase();
        const activas = [...this.tareas].filter((tarea) => !tarea.isEliminada());

        if (!consulta) {
            return activas;
        }

        return activas.filter((tarea) =>
            tarea.getTitulo().toLowerCase().includes(consulta)
        );
    }

    public obtenerTareasVencidas(): Tarea[] {
        return [...this.tareas]
            .filter((tarea) => !tarea.isEliminada())
            .filter(esVencida);
    }

    public obtenerTareasPrioritarias(): Tarea[] {
        return [...this.tareas]
            .filter((tarea) => !tarea.isEliminada())
            .filter(esPrioritaria);
    }

    public obtenerTareasOrdenadas(
        estrategia: EstrategiaOrden,
        tareasBase?: Tarea[]
    ): Tarea[] {
        const origen = tareasBase
            ? [...tareasBase].filter((tarea) => !tarea.isEliminada())
            : [...this.tareas].filter((tarea) => !tarea.isEliminada());

        return estrategia(origen);
    }
}