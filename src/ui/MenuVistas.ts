// Estructurada (Flujo interactivo de vistas, listados, detalle y tablero en consola)
import * as rl from 'readline-sync';
import { Tarea } from '../models/Tarea';
import { GestorTareas } from '../services/GestorTareas';
import {
    EstrategiaOrden,
    ordenarPorCreacionAsc,
    ordenarPorDificultad,
    ordenarPorTituloAsc,
    ordenarPorVencimientoAsc
} from '../utils/ordenamiento';
import {
    ContarTotalTareas,
    calcularPorcentajesPorEstado,
    contarPorDificultad,
    obtenerTareasRelacionadas
} from '../logic/estadisticas';
import { mostrarTablaTareas, pausar } from './helpers';

//Punto de entrada del submenú de vistas, consultas y estadísticas.

export function iniciarMenuVistas(gestor: GestorTareas): void {
    let enVistas = true;

    while (enVistas) {
        console.clear();
        console.log('====================================');
        console.log('     VISTAS, CONSULTAS Y REPORTES   ');
        console.log('====================================');
        console.log('1. Listados filtrados y ordenados');
        console.log('2. Consultar detalle de tarea (por # o ID)');
        console.log('3. Panel de estadisticas');
        console.log('0. Volver al menu principal');

        const opcion = rl.question('\nSelecciona una opcion: ').trim();

        switch (opcion) {
            case '1':
                vistaListadosFiltrados(gestor);
                break;
            case '2':
                vistaBuscarDetalleDirecto(gestor);
                break;
            case '3':
                vistaPanelEstadisticas(gestor);
                break;
            case '0':
                enVistas = false;
                break;
            default:
                console.log('\nOpcion no valida.');
                pausar();
                break;
        }
    }
}

//Listados dinámicos filtrados y ordenados en consola.

export function vistaListadosFiltrados(gestor: GestorTareas): void {
    console.clear();
    console.log('--- LISTADOS DINAMICOS DE TAREAS ---');
    console.log('1. Todas las tareas activas');
    console.log('2. Pendientes');
    console.log('3. En Curso');
    console.log('4. Terminadas');
    console.log('5. Canceladas');
    console.log('6. Vencidas');
    console.log('7. Prioritarias');
    console.log('0. Volver');

    const filtro = rl.question('\nSelecciona un filtro: ').trim();
    if (filtro === '0') return;

    let tareasFiltradas: Tarea[] = [];
    let tituloVista = '';

    switch (filtro) {
        case '1':
            tareasFiltradas = gestor.obtenerTareasActivas();
            tituloVista = 'TODAS LAS TAREAS ACTIVAS';
            break;
        case '2':
            tareasFiltradas = gestor.filtrarPorEstado('Pendiente');
            tituloVista = 'TAREAS PENDIENTES';
            break;
        case '3':
            tareasFiltradas = gestor.filtrarPorEstado('En Curso');
            tituloVista = 'TAREAS EN CURSO';
            break;
        case '4':
            tareasFiltradas = gestor.filtrarPorEstado('Terminada');
            tituloVista = 'TAREAS TERMINADAS';
            break;
        case '5':
            tareasFiltradas = gestor.filtrarPorEstado('Cancelada');
            tituloVista = 'TAREAS CANCELADAS';
            break;
        case '6':
            tareasFiltradas = gestor.obtenerTareasVencidas();
            tituloVista = 'TAREAS VENCIDAS';
            break;
        case '7':
            tareasFiltradas = gestor.obtenerTareasPrioritarias();
            tituloVista = 'TAREAS PRIORITARIAS';
            break;
        default:
            console.log('\nFiltro no valido.');
            pausar();
            return;
    }

    const tareasOrdenadas = seleccionarYOrdenar(gestor, tareasFiltradas);
    seleccionarTareaParaDetalle(gestor, tareasOrdenadas, tituloVista);
}

//Ordenamiento interactivo usando las estrategias puras de ordenamiento.ts.

function seleccionarYOrdenar(gestor: GestorTareas, tareas: Tarea[]): Tarea[] {
    if (tareas.length <= 1) return tareas;

    console.log('\nSelecciona criterio de ordenamiento:');
    console.log('1. Fecha de creacion | 2. Titulo (A-Z) | 3. Vencimiento | 4. Dificultad');
    const opcion = rl.question('> ').trim();

    const estrategias: Record<string, EstrategiaOrden> = {
        '1': ordenarPorCreacionAsc,
        '2': ordenarPorTituloAsc,
        '3': ordenarPorVencimientoAsc,
        '4': ordenarPorDificultad
    };

    const estrategiaElegida = estrategias[opcion] ?? ordenarPorCreacionAsc;
    return gestor.obtenerTareasOrdenadas(estrategiaElegida, tareas);
}


//Permite seleccionar una tarea por índice o UUID completo/parcial para ver su detalle.

function vistaBuscarDetalleDirecto(gestor: GestorTareas): void {
    console.clear();
    const activas = gestor.obtenerTareasActivas();
    console.log('--- DETALLE DE TAREA ---');
    mostrarTablaTareas(activas);

    if (activas.length === 0) {
        pausar();
        return;
    }

    const entrada = rl.question('\nIngresa el # de fila o el ID de la tarea (0 para volver): ').trim();
    if (entrada === '0' || entrada === '') return;

    // Primero intentamos coincidencia exacta por UUID mediante GestorTareas
    const porIdExacto = gestor.obtenerTareasPorId(entrada);
    if (porIdExacto) {
        vistaDetalleCompletoTarea(gestor, porIdExacto);
        return;
    }

    // Si es numérico, interpretamos como índice de tabla
    const indice = Number(entrada) - 1;
    if (!Number.isNaN(indice) && indice >= 0 && indice < activas.length) {
        vistaDetalleCompletoTarea(gestor, activas[indice]);
        return;
    }

    console.log('\nNo se encontro ninguna tarea activa con ese numero o ID.');
    pausar();
}

function seleccionarTareaParaDetalle(
    gestor: GestorTareas,
    lista: Tarea[],
    encabezado: string
): void {
    console.clear();
    console.log(`--- ${encabezado} (${lista.length}) ---`);
    mostrarTablaTareas(lista);

    if (lista.length === 0) {
        pausar();
        return;
    }

    const entrada = rl.question('\nIngresa el # de tarea para ver detalle completo (0 para volver): ').trim();
    if (entrada === '0' || entrada === '') return;

    const indice = Number(entrada) - 1;
    if (Number.isNaN(indice) || indice < 0 || indice >= lista.length) {
        console.log('\nNumero de tarea invalido.');
        pausar();
        return;
    }

    vistaDetalleCompletoTarea(gestor, lista[indice]);
}

//Detalle completo de una tarea, tareas relacionadas (estadisticas.ts) y borrado lógico.

export function vistaDetalleCompletoTarea(gestor: GestorTareas, tarea: Tarea): void {
    console.clear();
    console.log('====================================');
    console.log('       DETALLE DE LA TAREA          ');
    console.log('====================================');
    console.log(`ID:           ${tarea.getID()}`);
    console.log(`Titulo:       ${tarea.getTitulo()}`);
    console.log(`Descripcion:  ${tarea.getDescripcion() || '(Sin descripcion)'}`);
    console.log(`Estado:       ${tarea.getEstado()}`);
    console.log(`Dificultad:   ${tarea.getDificultadDecorada()} (${tarea.getDificultad()})`);
    console.log(`Creacion:     ${tarea.getFechaCreacion().toLocaleString('es-AR')}`);
    console.log(`Vencimiento:  ${tarea.getFechaVencimientoStr()}`);
    console.log(`Ult. Edicion: ${tarea.getUltimaEdicion().toLocaleString('es-AR')}`);
    console.log('------------------------------------');

    // Cálculo funcional de tareas relacionadas sobre la colección activa
    const todasActivas = gestor.obtenerTareasActivas();
    const relacionadas = obtenerTareasRelacionadas(tarea, todasActivas);

    console.log(`Tareas relacionadas (${relacionadas.length}):`);
    if (relacionadas.length === 0) {
        console.log('  (Ninguna tarea comparte palabras clave en el titulo)');
    } else {
        for (const rel of relacionadas) {
            console.log(`  - [${rel.getEstado()}] ${rel.getTitulo()} (${rel.getDificultadDecorada()})`);
        }
    }
    console.log('====================================');
    console.log('[1] Eliminar tarea (borrado logico) | [0] Volver');

    const accion = rl.question('> ').trim();
    if (accion === '1') {
        const confirmar = rl.question('Confirmar borrado logico de esta tarea? (s/n): ').trim().toLowerCase();
        if (confirmar === 's') {
            const eliminada = gestor.eliminarTarea(tarea.getID());
            if (eliminada) {
                console.log('\nTarea eliminada logicamente y guardada en disco.');
            } else {
                console.log('\nNo se pudo eliminar la tarea (ya no estaba activa).');
            }
            pausar();
        }
    }
}

//Tablero de estadísticas consumiendo funciones puras de estadisticas.ts.

export function vistaPanelEstadisticas(gestor: GestorTareas): void {
    console.clear();
    const activas = gestor.obtenerTareasActivas();
    const total = ContarTotalTareas(activas);
    const resumenEstados = calcularPorcentajesPorEstado(activas);
    const resumenDificultad = contarPorDificultad(activas);
    const vencidas = gestor.obtenerTareasVencidas().length;
    const prioritarias = gestor.obtenerTareasPrioritarias().length;

    console.log('====================================');
    console.log('       PANEL DE ESTADISTICAS        ');
    console.log('====================================');
    console.log(`Total de tareas activas: ${total}`);
    console.log(`Tareas vencidas:         ${vencidas}`);
    console.log(`Tareas prioritarias:     ${prioritarias}`);
    console.log('------------------------------------');

    if (total === 0) {
        console.log('No hay tareas activas registradas para calcular metricas.');
        console.log('====================================');
        pausar();
        return;
    }

    console.log('DISTRIBUCION POR ESTADO:');
    console.table(
        resumenEstados.map((item) => ({
            Estado: item.estado,
            Cantidad: item.cantidad,
            Porcentaje: `${item.porcentaje}%`
        }))
    );

    console.log('DISTRIBUCION POR DIFICULTAD:');
    const filasDificultad = Object.entries(resumenDificultad).map(([dificultad, cantidad]) => ({
        Dificultad: dificultad,
        Cantidad: cantidad,
        Porcentaje: `${Math.round((cantidad / total) * 100)}%`
    }));
    console.table(filasDificultad);

    console.log('====================================');
    pausar();
}