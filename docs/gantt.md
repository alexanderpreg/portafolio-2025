Spec: Gantt Generator

1. Descripción
   Desarrollar una aplicación web pequeña, moderna y fácil de usar para crear, editar y exportar cronogramas Gantt.

La herramienta debe permitir generar:

- Un cronograma para un único proyecto.
- Un cronograma consolidado de varios proyectos.
  El flujo principal es: ingresar datos → generar Gantt → ajustar visualmente → exportar.

2. Objetivos

- Crear cronogramas sin depender de una plataforma completa de gestión de proyectos.
- Facilitar la carga y edición de actividades.
- Visualizar fechas, duración, fases, hitos y dependencias.
- Obtener una salida clara y presentable para compartir con equipos o clientes.

3. Alcance funcional
   3.1 Crear cronograma
   Al iniciar, permitir elegir:

- Proyecto individual
- Varios proyectos
  Solicitar un nombre para el cronograma y, opcionalmente, una descripción y fecha de inicio.
  3.2 Ingresar actividades
  Cada actividad debe admitir:
- Nombre
- Proyecto (requerido en modo multiproyecto)
- Fase o grupo (opcional)
- Fecha de inicio
- Fecha de fin o duración
- Responsable (opcional)
- Porcentaje de avance (opcional, por defecto 0 %)
- Dependencias con otras actividades (opcional)
- Indicador de hito (opcional)
  La entrada debe ser posible mediante:
- Formulario sencillo para agregar actividades.
- Tabla editable para modificar varias actividades rápidamente.
  3.3 Generar y visualizar el Gantt
  Generar automáticamente el diagrama a partir de los datos ingresados.

La vista debe incluir:

- Lista de proyectos, fases y actividades a la izquierda.
- Línea de tiempo a la derecha.
- Barras con posición y longitud según fechas y duración.
- Hitos representados con un marcador distinto.
- Línea vertical para indicar la fecha actual.
- Dependencias visibles cuando estén definidas.
- Avance representado dentro o sobre la barra de la actividad.
  3.4 Edición visual
  Permitir:
- Arrastrar una barra para cambiar su inicio y fin manteniendo la duración.
- Redimensionar los extremos para cambiar la duración.
- Editar nombre, fechas, duración, responsable y avance desde un panel o tabla.
- Agregar, eliminar y duplicar actividades.
- Expandir y contraer grupos o proyectos.
  Los cambios realizados en la tabla o en el Gantt deben mantenerse sincronizados.
  3.5 Navegación temporal
  Incluir controles para:
- Zoom: día, semana, mes y trimestre.
- Navegar hacia adelante y atrás en el tiempo.
- Ajustar la vista al rango completo del cronograma.
- Mostrar fechas en un formato legible.
  3.6 Personalización y exportación
  Permitir personalizar:
- Título del cronograma.
- Colores de proyectos o fases.
- Visibilidad de responsables, avance y dependencias.
  Exportaciones:
- PDF: cronograma listo para compartir o presentar.
- PNG: imagen del Gantt.
- Excel/CSV: datos de actividades.
  La exportación debe respetar, en lo posible, el rango temporal y los elementos visibles seleccionados.
  3.7 Guardado
  Para la primera versión:
- Guardar cronogramas en el almacenamiento local del navegador.
- Permitir abrir, editar, duplicar y eliminar cronogramas guardados.
- Considerar exportar e importar el proyecto como JSON para respaldo.
  No se requiere autenticación ni backend en el MVP.

4. Interfaz y experiencia de usuario
   Diseño general

- Estética SaaS moderna, limpia y profesional.
- Priorizar desktop; mantener una adaptación usable en pantallas pequeñas.
- Interfaz en español.
- Navegación simple, sin módulos innecesarios.
- Acciones principales visibles: Nuevo cronograma, Agregar actividad, Exportar.
  Estructura sugerida

1. Inicio / Cronogramas
   - Crear cronograma.
   - Listar cronogramas guardados.
   - Abrir, duplicar o eliminar.
2. Editor de cronograma
   - Encabezado con nombre y acciones.
   - Barra de herramientas con zoom, filtros y exportación.
   - Tabla de actividades a la izquierda.
   - Gantt a la derecha.
   - Panel lateral opcional para editar una actividad seleccionada.
     Principios UX

- Agregar una actividad debe requerir pocos pasos.
- Usar edición en línea cuando sea práctico.
- Mostrar errores de fechas y dependencias con mensajes claros.
- Confirmar acciones destructivas.
- Evitar formularios extensos y opciones avanzadas que no sean necesarias para el MVP.

5. Reglas de negocio

- La fecha de fin no puede ser anterior a la fecha de inicio.
- La duración mínima de una actividad es un día.
- Si el usuario cambia inicio o fin, recalcular duración.
- Si cambia duración, recalcular fin según la fecha de inicio.
- Las dependencias no pueden apuntar a la misma actividad ni crear ciclos.
- El avance debe estar entre 0 y 100 %.
- En modo multiproyecto, cada actividad debe pertenecer a un proyecto.
- El rango temporal del Gantt debe ajustarse al conjunto de actividades, con margen visual.

6. Modelo de datos sugerido
   type Schedule = {
   id: string;
   name: string;
   mode: "single" | "multi";
   description?: string;
   createdAt: string;
   updatedAt: string;
   projects: Project[];
   };

type Project = {
id: string;
name: string;
color?: string;
tasks: Task[];
};

type Task = {
id: string;
name: string;
phase?: string;
startDate: string; // YYYY-MM-DD
endDate: string; // YYYY-MM-DD
duration: number;
assignee?: string;
progress: number; // 0-100
dependencies: string[]; // IDs de tareas
isMilestone: boolean;
}; 7. Requisitos técnicos sugeridos

- Next.js
- TypeScript
- Tailwind CSS
- Librería de componentes accesible
- Librería Gantt compatible con edición interactiva, o componente propio si la librería no cubre las necesidades visuales
- Persistencia inicial en localStorage
- Exportación PDF/PNG y CSV/XLSX
  Mantener la lógica de fechas y dependencias separada de los componentes de interfaz.

8. Criterios de aceptación

- El usuario puede crear un cronograma individual o multiproyecto.
- Puede agregar, editar, duplicar y eliminar actividades.
- El Gantt se genera automáticamente a partir de las fechas.
- Las barras se pueden mover y redimensionar, y los datos se actualizan.
- Puede cambiar el zoom y navegar por la línea de tiempo.
- Puede guardar y volver a abrir cronogramas en el mismo navegador.
- Puede exportar el cronograma a PDF y PNG, y los datos a CSV o Excel.
- Se validan fechas, duración, avance y dependencias.
- La interfaz es clara, usable y está completamente en español.

9. Fuera del alcance del MVP

- Gestión de usuarios, roles y permisos.
- Colaboración en tiempo real.
- Asignación avanzada de recursos y capacidad.
- Seguimiento de horas y costos.
- Gestión de Scrum, sprints o incidencias.
- Notificaciones y automatizaciones.
- Integraciones con herramientas externas.

10. Prioridad de implementación
    MVP
1. Crear cronograma individual o multiproyecto.
1. CRUD de proyectos y actividades.
1. Gantt automático con tabla sincronizada.
1. Edición de fechas y duración.
1. Zoom y navegación temporal.
1. Guardado local.
1. Exportación a PDF y PNG.
   Iteración posterior
1. Dependencias visuales.
1. Hitos y avance.
1. Importar/exportar JSON.
1. Exportación Excel.
1. Personalización avanzada de estilos.
