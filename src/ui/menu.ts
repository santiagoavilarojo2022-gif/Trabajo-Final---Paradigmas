import * as rl from 'readline-sync';
import { Tarea } from '../models/Tarea';
import { DatosActualizacionTarea, GestorTareas } from '../services/GestorTareas';
import {
    EstrategiaOrden,
    ordenarPorCreacionAsc,
    ordenarPorDificultad,
    ordenarPorTituloAsc,
    ordenarPorVencimientoAsc
} from '../utils/ordenamiento';
import {
    mostrarTablaTareas,
    pausar,
    pedirDificultad,
    pedirEstado,
    pedirFecha,
    pedirTextoObligatorio
} from './helpers';
import { iniciarMenuVistas } from './MenuVistas';

export function iniciarMenu(gestor: GestorTareas): void {
    let ejecutando = true;

    while (ejecutando) {
        console.clear();
        console.log('====================================');
        console.log('       GESTOR DE TAREAS - CLI       ');
        console.log('====================================');
        console.log('1. Ver y gestionar tareas');
        console.log('2. Buscar tarea por titulo');
        console.log('3. Agregar nueva tarea');
        console.log('4. Vistas avanzadas y estadisticas');
        console.log('0. Salir');

        const opcion = rl.question('\nSelecciona una opcion: ').trim();

        switch (opcion) {
            case '1':
                menuListarTareas(gestor);
                break;
            case '2':
                menuBuscarTarea(gestor);
                break;
            case '3':
                menuAgregarTarea(gestor);
                break;
            case '4':
                iniciarMenuVistas(gestor);
                break;
            case '0':
                ejecutando = false;
                console.log('\nHasta luego.');
                break;
            default:
                console.log('\nOpcion no valida.');
                pausar();
                break;
        }
    }
}

function menuListarTareas(gestor: GestorTareas): void {
    console.clear();
    console.log('--- FILTRAR TAREAS ---');
    console.log('1. Todas las activas');
    console.log('2. Pendientes');
    console.log('3. En Curso');
    console.log('4. Terminadas');
    console.log('5. Canceladas');
    console.log('6. Vencidas');
    console.log('7. Prioritarias');
    console.log('0. Volver');

    const filtro = rl.question('\nFiltro: ').trim();
    if (filtro === '0') return;

    let filtradas: Tarea[] = [];

    switch (filtro) {
        case '1':
            filtradas = gestor.obtenerTareasActivas();
            break;
        case '2':
            filtradas = gestor.filtrarPorEstado('Pendiente');
            break;
        case '3':
            filtradas = gestor.filtrarPorEstado('En Curso');
            break;
        case '4':
            filtradas = gestor.filtrarPorEstado('Terminada');
            break;
        case '5':
            filtradas = gestor.filtrarPorEstado('Cancelada');
            break;
        case '6':
            filtradas = gestor.obtenerTareasVencidas();
            break;
        case '7':
            filtradas = gestor.obtenerTareasPrioritarias();
            break;
        default:
            console.log('\nFiltro invalido.');
            pausar();
            return;
    }

    const ordenadas = aplicarOrdenamiento(gestor, filtradas);
    seleccionarDeLista(gestor, ordenadas);
}

function aplicarOrdenamiento(gestor: GestorTareas, tareas: Tarea[]): Tarea[] {
    if (tareas.length <= 1) return tareas;

    console.log('\nOrdenar por:');
    console.log('1. Fecha de creacion | 2. Titulo (A-Z) | 3. Vencimiento | 4. Dificultad');
    const opcion = rl.question('> ').trim();

    const estrategias: Record<string, EstrategiaOrden> = {
        '1': ordenarPorCreacionAsc,
        '2': ordenarPorTituloAsc,
        '3': ordenarPorVencimientoAsc,
        '4': ordenarPorDificultad
    };

    const estrategia = estrategias[opcion] || ordenarPorCreacionAsc;
    return gestor.obtenerTareasOrdenadas(estrategia, tareas);
}

function menuBuscarTarea(gestor: GestorTareas): void {
    console.clear();
    console.log('--- BUSCAR TAREA ---');
    const termino = pedirTextoObligatorio('Ingresa palabra clave del titulo: ');

    const coincidencias = gestor.buscarPorTitulo(termino);
    seleccionarDeLista(gestor, coincidencias);
}

function seleccionarDeLista(gestor: GestorTareas, lista: Tarea[]): void {
    console.clear();
    mostrarTablaTareas(lista);

    if (lista.length === 0) {
        pausar();
        return;
    }

    const entrada = rl.question('\nIngresa el # de tarea para ver detalle (0 para volver): ').trim();
    const indice = Number(entrada) - 1;

    if (entrada === '0' || entrada === '') return;

    if (isNaN(indice) || indice < 0 || indice >= lista.length) {
        console.log('Numero de tarea invalido.');
        pausar();
        return;
    }

    menuDetalleTarea(gestor, lista[indice]);
}

function menuDetalleTarea(gestor: GestorTareas, tarea: Tarea): void {
    console.clear();
    console.log('====================================');
    console.log(`Titulo:       ${tarea.getTitulo()}`);
    console.log(`Descripcion:  ${tarea.getDescripcion() || '(Sin descripcion)'}`);
    console.log(`Estado:       ${tarea.getEstado()}`);
    console.log(`Dificultad:   ${tarea.getDificultadDecorada()} (${tarea.getDificultad()})`);
    console.log(`Creacion:     ${tarea.getFechaCreacion().toLocaleDateString('es-AR')}`);
    console.log(`Vencimiento:  ${tarea.getFechaVencimientoStr()}`);
    console.log(`Ult. Edicion: ${tarea.getUltimaEdicion().toLocaleDateString('es-AR')}`);
    console.log('====================================');
    console.log('[1] Editar tarea | [2] Eliminar tarea | [0] Volver');

    const accion = rl.question('> ').trim();

    if (accion === '1') {
        menuEditarTarea(gestor, tarea);
    } else if (accion === '2') {
        const confirmar = rl.question('Seguro que queres eliminarla? (s/n): ').trim().toLowerCase();
        if (confirmar === 's') {
            gestor.eliminarTarea(tarea.getID());
            console.log('Tarea eliminada.');
            pausar();
        }
    }
}

function menuEditarTarea(gestor: GestorTareas, tarea: Tarea): void {
    console.log('\nDeja vacio y presiona Enter para mantener el valor actual.');

    const nuevoTitulo = rl.question(`Titulo (${tarea.getTitulo()}): `).trim();
    const nuevaDesc = rl.question(`Descripcion (${tarea.getDescripcion()}): `).trim();
    const nuevoEstado = pedirEstado(true);
    const nuevaDificultad = pedirDificultad(true);
    const nuevaFecha = pedirFecha('Nuevo vencimiento AAAA-MM-DD (Enter para mantener): ');

    const cambios: DatosActualizacionTarea = {};

    if (nuevoTitulo !== '') cambios.titulo = nuevoTitulo;
    if (nuevaDesc !== '') cambios.descripcion = nuevaDesc;
    if (nuevoEstado) cambios.estado = nuevoEstado;
    if (nuevaDificultad) cambios.dificultad = nuevaDificultad;
    if (nuevaFecha) cambios.fechaVencimiento = nuevaFecha;

    try {
        gestor.actualizarTarea(tarea.getID(), cambios);
        console.log('\nTarea actualizada correctamente.');
    } catch (error) {
        const mensaje = error instanceof Error ? error.message : String(error);
        console.log(`\nError al actualizar: ${mensaje}`);
    }
    pausar();
}

function menuAgregarTarea(gestor: GestorTareas): void {
    console.clear();
    console.log('--- NUEVA TAREA ---');

    const titulo = pedirTextoObligatorio('Titulo: ');
    const descripcion = rl.question('Descripcion (opcional): ').trim();
    const dificultad = pedirDificultad(false)!;
    const fechaVencimiento = pedirFecha('Fecha de vencimiento AAAA-MM-DD (opcional): ');

    try {
        const nuevaTarea = new Tarea(titulo, descripcion, 'Pendiente', dificultad, fechaVencimiento);
        gestor.agregarTarea(nuevaTarea);
        console.log('\nTarea agregada con exito.');
    } catch (error) {
        const mensaje = error instanceof Error ? error.message : String(error);
        console.log(`\nError al crear la tarea: ${mensaje}`);
    }
    pausar();
}