# 📝 ToDo List Multiparadigma — Trabajo Práctico Final

Aplicación de gestión de tareas por consola desarrollada en TypeScript para **Paradigmas de Programación**, integrando **Programación Estructurada**, **Programación Orientada a Objetos** y **Programación Funcional**, con persistencia local en JSON.

---

## 🚀 1. Cómo inicializar el proyecto en tu compu

Seguí estos pasos la primera vez que bajes el proyecto (o cada vez que alguien sume librerías nuevas):

1. **Clonar o sincronizar el repositorio (GitHub Desktop):**
   * Si todavía no tenés el proyecto: abrí GitHub Desktop $\rightarrow$ **File > Clone Repository...**, elegí este repositorio y clonalo en tu computadora.
   * Si ya lo tenías clonado: asegurate de estar en la rama **`main`**, apretá **Fetch origin** arriba a la derecha y luego **Pull origin** para bajar la estructura base y los tipos.
2. **Instalar dependencias:**
   * Abrí la carpeta del proyecto en VS Code, abrí la terminal (`Ctrl + ñ` o `Ctrl + J`) y ejecutá:
     ```bash
     npm install
     ```
   *(Este comando lee el `package.json` e instala automáticamente `typescript`, `tsx`, `nodemon`, `readline-sync`, `uuid` y todos sus tipados).*
3. **Verificar que todo funciona:**
   * Corré el proyecto en la terminal con:
     ```bash
     npm start
     ```
   * Si ves en consola `"Proyecto ToDoList inicializado"` sin errores, ya tenés el entorno listo para programar.

---

## 💻 2. Comandos útiles del proyecto

* **`npm start`**: Ejecuta el programa una vez usando `tsx main.ts`. (Recomendado para probar los menús interactivos sin interferencias en el teclado).
* **`npm run dev`**: Ejecuta el programa en modo escucha con `nodemon` (reinicia solo cada vez que guardás un archivo).

---

## 📁 3. Estructura de carpetas y responsabilidades

Cada carpeta representa una capa del sistema para que podamos trabajar en paralelo sin pisar archivos ajenos:

```text
├── src/
│   ├── types/       # Contratos y tipos base (Estado, Dificultad) [US #1]
│   ├── models/      # Entidad Tarea con encapsulamiento y serialización (POO) [US #2]
│   ├── logic/       # Predicados puros y estadísticas (Programación Funcional) [US #3, US #6]
│   ├── utils/       # Estrategias puras de ordenamiento (Programación Funcional) [US #4]
│   ├── services/    # GestorTareas y persistencia en JSON (POO) [US #5, US #7]
│   └── ui/          # Menús y vistas por consola (Programación Estructurada) [US #8, US #9]
├── main.ts          # Punto de entrada de la aplicación
├── .gitignore       # Ignora node_modules y tareas.json local
├── package.json     # Dependencias y scripts
└── tsconfig.json    # Configuración del compilador TypeScript
```

---

## 🌿 4. Flujo de trabajo obligatorio en GitHub Desktop

> ⚠️ **PROHIBIDO TRABAJAR O PUSHEAR DIRECTO A `main`:** La rama `main` debe mantenerse siempre estable y compilando.

Cada vez que arranques una User Story, seguí este orden:

1. **Actualizar `main`:** En GitHub Desktop, parate en **`main`** y apretá **Fetch origin** / **Pull origin**.
2. **Crear tu rama:** Hacé clic en **Current Branch > New Branch**, nombrala según tu tarea (ej. `feat/us3-predicados` o `feat/us5-gestor-json`) y creala.
3. **Desarrollar y probar:** Trabajá únicamente en los archivos asignados a tu US y probá que compile ejecutando `npm start`.
4. **Hacer Commit:** En GitHub Desktop, revisá tus cambios en el panel izquierdo, escribí un mensaje claro (ej. `feat(us3): agregar predicados de estado y prioridad`) y apretá **Commit to <tu-rama>**.
5. **Subir y pedir revisión:** Apretá **Publish branch** (o **Push origin**) y avisá al equipo para hacer el merge ordenado a `main`.
6. **Sincronizar tras un Merge ajeno:** Si un compañero avisa que mergeó una US a `main`, volvé a **`main`**, hacé **Pull origin**, pasate a tu rama y andá a **Branch > Update from main** para traerte lo nuevo sin conflictos.