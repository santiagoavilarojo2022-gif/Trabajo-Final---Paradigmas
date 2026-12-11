import * as rl from 'readline-sync';
import { Tarea } from '../models/Tarea';
import { Dificultad, Estado } from '../types';

export function pausar(): void {
    rl.question('\nPresiona Enter para continuar...');
}

export function pedirTextoObligatorio(mensaje: string): string {
    let valor = rl.question(mensaje).trim();
    while (valor === '') {
        console.log('Este campo no puede estar vacio.');
        valor = rl.question(mensaje).trim();
    }
    return valor;
}

export function pedirDificultad(opcional: boolean = false): Dificultad | undefined {
    console.log('Dificultad: [1] Facil | [2] Medio | [3] Dificil');
    const mapa: Record<string, Dificultad> = {
        '1': 'Facil',
        '2': 'Medio',
        '3': 'Dificil'
    };

    while (true) {
        const entrada = rl.question('> ').trim();
        if (opcional && entrada === '') return undefined;
        if (mapa[entrada]) return mapa[entrada];
        console.log('Opcion invalida. Ingresa 1, 2 o 3.');
    }
}

export function pedirEstado(opcional: boolean = false): Estado | undefined {
    console.log('Estado: [1] Pendiente | [2] En Curso | [3] Terminada | [4] Cancelada');
    const mapa: Record<string, Estado> = {
        '1': 'Pendiente',
        '2': 'En Curso',
        '3': 'Terminada',
        '4': 'Cancelada'
    };

    while (true) {
        const entrada = rl.question('> ').trim();
        if (opcional && entrada === '') return undefined;
        if (mapa[entrada]) return mapa[entrada];
        console.log('Opcion invalida. Ingresa 1, 2, 3 o 4.');
    }
}

export function pedirFecha(mensaje: string): Date | undefined {
    while (true) {
        const entrada = rl.question(mensaje).trim();
        if (entrada === '') return undefined;

        const fecha = new Date(`${entrada}T23:59:59`);
        if (!isNaN(fecha.getTime())) return fecha;

        console.log('Formato invalido. Usa AAAA-MM-DD (ej: 2026-12-20) o Enter para omitir.');
    }
}

export function mostrarTablaTareas(tareas: Tarea[]): void {
    if (tareas.length === 0) {
        console.log('\nNo hay tareas para mostrar.');
        return;
    }

    const filas: Record<string, string | number>[] = [];

    for (let i = 0; i < tareas.length; i++) {
        filas.push({
            '#': i + 1,
            Titulo: tareas[i].getTitulo(),
            Estado: tareas[i].getEstado(),
            Dificultad: tareas[i].getDificultadDecorada(),
            Vencimiento: tareas[i].getFechaVencimientoStr()
        });
    }

    console.table(filas);
}