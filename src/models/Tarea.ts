//POO
import { v4 as uuidv4 } from 'uuid';
import { Estado, Dificultad } from '../types';

export interface TareaJSON {
    id: string;
    titulo: string;
    descripcion: string;
    estado: Estado;
    dificultad: Dificultad;
    fechaCreacion: string;
    fechaVencimiento: string | null;
    ultimaEdicion: string;
    eliminada: boolean;
}

export class Tarea {
    private id: string;
    private titulo: string;
    private descripcion: string;
    private estado: Estado;
    private dificultad: Dificultad;
    private fechaCreacion: Date;
    private fechaVencimiento?: Date;
    private ultimaEdicion: Date;
    private eliminada: boolean;

    constructor(
        titulo: string,
        descripcion: string = '',
        estado: Estado = 'Pendiente',
        dificultad: Dificultad = 'Facil',
        fechaVencimiento?: Date
    ) {
        const tituloLimpio = titulo.trim();
        if (tituloLimpio.length === 0 || tituloLimpio.length > 100) {
            throw new Error('El titulo debe tener entre 1 y 100 caracteres.');
        }

        this.id = uuidv4();
        this.titulo = tituloLimpio;
        this.descripcion = descripcion.trim();
        this.estado = estado;
        this.dificultad = dificultad;
        this.fechaCreacion = new Date();
        this.ultimaEdicion = new Date(this.fechaCreacion);
        this.fechaVencimiento = fechaVencimiento;
        this.eliminada = false;
    }

    getID(): string {
        return this.id;
    }

    getTitulo(): string {
        return this.titulo;
    }

    getDescripcion(): string {
        return this.descripcion;
    }

    getEstado(): Estado {
        return this.estado;
    }

    getDificultad(): Dificultad {
        return this.dificultad;
    }

    getFechaCreacion(): Date {
        return this.fechaCreacion;
    }

    getFechaVencimiento(): Date | undefined {
        return this.fechaVencimiento;
    }

    getUltimaEdicion(): Date {
        return this.ultimaEdicion;
    }

    isEliminada(): boolean {
        return this.eliminada;
    }

    setTitulo(nuevo: string): void {
        const nuevoTitulo = nuevo.trim();
        if (nuevoTitulo.length === 0 || nuevoTitulo.length > 100) {
            throw new Error('El titulo debe tener entre 1 y 100 caracteres.');
        }
        this.titulo = nuevoTitulo;
        this.actualizarUltimaEdicion();
    }

    setDescripcion(nueva: string): void {
        this.descripcion = nueva.trim();
        this.actualizarUltimaEdicion();
    }

    setEstado(nuevo: Estado): void {
        this.estado = nuevo;
        this.actualizarUltimaEdicion();
    }

    setDificultad(nueva: Dificultad): void {
        this.dificultad = nueva;
        this.actualizarUltimaEdicion();
    }

    setFechaVencimiento(fecha?: Date): void {
        if (fecha && fecha < this.fechaCreacion) {
            throw new Error('La fecha de vencimiento no puede ser anterior a la fecha de creacion.');
        }
        this.fechaVencimiento = fecha;
        this.actualizarUltimaEdicion();
    }

    eliminar(): void {
        this.eliminada = true;
        this.actualizarUltimaEdicion();
    }

    private actualizarUltimaEdicion(): void {
        this.ultimaEdicion = new Date();
    }

    getDificultadDecorada(): string {
        const mapa: Record<Dificultad, string> = {
            Facil: '⭐',
            Medio: '⭐⭐',
            Dificil: '⭐⭐⭐'
        };
        return mapa[this.dificultad];
    }

    getFechaVencimientoStr(): string {
        return this.fechaVencimiento
            ? this.fechaVencimiento.toLocaleDateString('es-AR')
            : 'Sin vencimiento';
    }

    toJSON(): TareaJSON {
        return {
            id: this.id,
            titulo: this.titulo,
            descripcion: this.descripcion,
            estado: this.estado,
            dificultad: this.dificultad,
            fechaCreacion: this.fechaCreacion.toISOString(),
            fechaVencimiento: this.fechaVencimiento ? this.fechaVencimiento.toISOString() : null,
            ultimaEdicion: this.ultimaEdicion.toISOString(),
            eliminada: this.eliminada
        };
    }

    static fromJSON(data: TareaJSON): Tarea {
        const tarea = new Tarea(
            data.titulo,
            data.descripcion,
            data.estado,
            data.dificultad,
            data.fechaVencimiento ? new Date(data.fechaVencimiento) : undefined
        );
        tarea.id = data.id;
        tarea.fechaCreacion = new Date(data.fechaCreacion);
        tarea.ultimaEdicion = new Date(data.ultimaEdicion);
        tarea.eliminada = data.eliminada;
        return tarea;
    }
}