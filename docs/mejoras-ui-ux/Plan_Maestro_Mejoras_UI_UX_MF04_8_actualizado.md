# Plan maestro de mejoras UI/UX
## Proyecto Final de Carrera – Voluntariado Geolocalizado

**Versión:** 1.3 — 13/12/2026 (cierre funcional MF-04.8)\
**Estado:** MF-04.7 activada localmente y cierre Git registrado según continuidad del proyecto; MF-04.8 implementada, regresión y activación habitual aprobadas; registro Git pendiente.\
**Alcance:** Aplicación móvil Android y portal web.\
**Fecha objetivo del proyecto:** 17/12/2026.

## 1. Objetivo general

Mejorar integralmente la apariencia visual, la experiencia de usuario, la navegación, las interacciones y las transiciones de Voluntariado Geolocalizado, buscando un producto moderno, atractivo, intuitivo, dinámico y profesional. Incorporar creatividad en la presentación y los recorridos, evitando que el sistema se perciba como un conjunto de formularios independientes. Conservar el comportamiento funcional, la arquitectura y las reglas de negocio previamente desarrolladas y validadas.

La campaña se relaciona con las mejoras UI/UX documentadas en las actividades 3.0.1 y 4.4.2. Su alcance concreto y esfuerzo deberán contrastarse con el cronograma vigente; esta hoja de ruta no modifica por sí sola la EDT ni la línea base formal.

## 2. Principios generales de diseño

| ID | Principio | Descripción |
|---|---|---|
| PD-01 | Identidad visual | Estética propia relacionada con solidaridad, comunidad y participación social. |
| PD-02 | Consistencia | Criterios visuales comunes en todas las interfaces. |
| PD-03 | Modernidad | Patrones de diseño e interacción propios de aplicaciones modernas. |
| PD-04 | Intuitividad | Comprender qué hacer sin instrucciones adicionales. |
| PD-05 | Creatividad | Soluciones visuales y de navegación que aporten valor. |
| PD-06 | Continuidad | Cada acción tiene respuesta y conduce naturalmente a la siguiente. |
| PD-07 | Accesibilidad | Contraste, legibilidad, tamaños táctiles y claridad. |
| PD-08 | Rendimiento | Evitar que animaciones o mejoras visuales deterioren el rendimiento. |
| PD-09 | Reutilización | Componentes compartidos y mantenibles. |
| PD-10 | Integridad funcional | Conservar funcionalidades, validaciones y reglas de negocio. |
| PD-11 | Adaptabilidad | Ajustar presentación a tamaño de pantalla y contexto. |
| PD-12 | Retroalimentación | Informar resultado y estado de cada operación. |

## 3. Mejoras visuales transversales

### 3.1. Paleta inicial

Basada en los mockups de SC-01; ajustar después de probar los diseños y verificar contraste.

| Color | Código | Uso |
|---|---|---|
| Verde principal | `#1F6F5C` | Identidad y acciones principales |
| Verde oscuro | `#164C40` | Encabezados y destacados |
| Verde suave | `#E6F2EF` | Fondos secundarios |
| Blanco | `#FFFFFF` | Tarjetas y superficies |
| Gris claro | `#F6F8F7` | Fondo general |
| Gris oscuro | `#1F2937` | Textos principales |
| Naranja | `#D97706` | Destacados y advertencias |
| Rojo | `#C62828` | Errores y acciones destructivas |
| Azul | `#2563A6` | Información y acciones complementarias |

### 3.2. Lista de control visual


| ID | Mejora o actividad | Estado |
|---|---|---|
| VIS-01 | Definir paleta de colores unificada | ⬜ Pendiente |
| VIS-02 | Modernizar tarjetas y contenedores | ⬜ Pendiente |
| VIS-03 | Mejorar jerarquías visuales | ⬜ Pendiente |
| VIS-04 | Unificar estilos de botones | ⬜ Pendiente |
| VIS-05 | Incorporar iconografía profesional y consistente, reemplazando emojis cuando corresponda | ⬜ Pendiente |
| VIS-06 | Mejorar tipografías y espaciados | ⬜ Pendiente |
| VIS-07 | Diseñar estados de carga, error, vacío y éxito | ⬜ Pendiente |
| VIS-08 | Incorporar fotografías e ilustraciones cuando aporten valor | ⬜ Pendiente |
| VIS-09 | Mejorar etiquetas de estados y categorías | ⬜ Pendiente |
| VIS-10 | Unificar encabezados y barras de navegación | ⬜ Pendiente |
| VIS-11 | Modernizar campos de formularios | ⬜ Pendiente |
| VIS-12 | Incorporar grillas de dos columnas | ⬜ Pendiente |
| VIS-13 | Adaptar componentes a diferentes tamaños de pantalla | ⬜ Pendiente |
| VIS-14 | Crear componentes visuales reutilizables | ⬜ Pendiente |

### 3.3. Presentación inspirada en Mercado Libre

Tomar como referencia su experiencia de descubrimiento de contenido, sin copiar su marca ni su estética comercial. Adaptarla a la identidad solidaria del proyecto.

| Elemento | Aplicación |
|---|---|
| Grilla de dos columnas | Exploración de oportunidades y organizaciones |
| Tarjetas visuales | Imagen, título, organización, categoría y datos relevantes |
| Carruseles horizontales | Recomendaciones y oportunidades destacadas |
| Categorías de acceso rápido | Tipos de actividades de voluntariado |
| Buscador destacado | Acceso directo a búsquedas |
| Etiquetas visuales | Urgencia, disponibilidad, distancia y estados reales |
| Secciones personalizadas | Oportunidades recomendadas o cercanas |
| Carga progresiva | Presentación gradual del contenido |
| Filtros interactivos | Refinamiento de resultados |
| Navegación contextual | Retorno sin perder filtros ni posición |

La grilla de dos columnas se utilizará principalmente para descubrimiento, con adaptación a pantallas estrechas y textos grandes. No será obligatoria en administración, formularios ni tarjetas que requieran más información.

## 4. Flujos, navegación y transiciones

### 4.1. Transiciones y animaciones

| ID | Mejora o actividad | Estado |
|---|---|---|
| TRA-01 | Transiciones suaves entre pantallas | ⬜ Pendiente |
| TRA-02 | Entrada y salida progresiva de componentes | ⬜ Pendiente |
| TRA-03 | Animaciones de selección de botones y tarjetas | ⬜ Pendiente |
| TRA-04 | Transiciones entre tarjetas y pantallas de detalle | ⬜ Pendiente |
| TRA-05 | Ventanas inferiores deslizantes (bottom sheets) | ⬜ Pendiente |
| TRA-06 | Confirmaciones visuales animadas | ⬜ Pendiente |
| TRA-07 | Indicadores de carga mediante skeleton loaders | ⬜ Pendiente |
| TRA-08 | Transiciones al aplicar filtros | ⬜ Pendiente |
| TRA-09 | Animaciones de expansión y contracción | ⬜ Pendiente |
| TRA-10 | Transiciones entre mapa y listado | ⬜ Pendiente |
| TRA-11 | Animaciones discretas de indicadores de progreso | ⬜ Pendiente |
| TRA-12 | Retroalimentación háptica en acciones relevantes, si resulta conveniente | ⬜ Pendiente |
| TRA-13 | Compatibilidad con preferencias de movimiento reducido | ⬜ Pendiente |

Las animaciones deberán orientar, confirmar acciones, explicar cambios de estado o mantener continuidad visual. No deben retrasar operaciones, bloquear navegación ni mostrar éxito antes de recibir confirmación del backend.

### 4.2. Interacción

| ID | Mejora o actividad | Estado |
|---|---|---|
| UX-01 | Reducir pasos innecesarios | ⬜ Pendiente |
| UX-02 | Conservar filtros al regresar | ⬜ Pendiente |
| UX-03 | Conservar posición de desplazamiento | ⬜ Pendiente |
| UX-04 | Destacar acción principal de cada interfaz | ⬜ Pendiente |
| UX-05 | Incorporar accesos directos contextuales | ⬜ Pendiente |
| UX-06 | Presentar información progresivamente | ⬜ Pendiente |
| UX-07 | Mejorar confirmaciones de operaciones | ⬜ Pendiente |
| UX-08 | Incorporar formularios guiados por pasos | ⬜ Pendiente |
| UX-09 | Mejorar validaciones durante la carga de datos | ⬜ Pendiente |
| UX-10 | Orientar hacia la siguiente acción | ⬜ Pendiente |
| UX-11 | Ofrecer alternativas cuando no existan resultados | ⬜ Pendiente |
| UX-12 | Incorporar reintentos ante errores | ⬜ Pendiente |
| UX-13 | Mejorar seguimiento visual de estados | ⬜ Pendiente |
| UX-14 | Prevenir pérdida accidental de datos ingresados | ⬜ Pendiente |
| UX-15 | Mejorar acceso a elementos relacionados desde notificaciones | ⬜ Pendiente |

## 5. Mejoras creativas prioritarias

### 5.1. Descubrimiento de oportunidades

- Grillas de dos columnas, carruseles horizontales, categorías con iconografía y tarjetas con imágenes representativas.
- Recomendaciones personalizadas, oportunidades cercanas, actividades próximas y actividades que necesitan voluntarios, únicamente con datos disponibles y criterios verificables.
- Distancia, cupos, acceso al mapa y transición hacia el detalle.
- En el detalle: imagen destacada, información jerarquizada y acción principal visible.
- Al inscribirse: bottom sheet con resumen de actividad, fecha, ubicación y organización; confirmación según respuesta real del backend; opción de consultar la inscripción sin perder el contexto de origen.

### 5.2. Mapa interactivo enriquecido

Marcadores diferenciados por categorías, tarjetas deslizantes al seleccionar un marcador, sincronización mapa/listado, distancia y acceso directo al detalle. Conservar filtros, ubicación y selección cuando se alternen vistas. Respetar consentimiento de geolocalización y ofrecer ubicación manual cuando corresponda.

### 5.3. Experiencia de participación solidaria

Transmitir el propósito social mediante mensajes, imágenes e interacciones positivas. Dar protagonismo al historial y las calificaciones existentes; destacar participaciones efectivamente completadas. Evitar gamificación artificial y estadísticas de impacto no respaldadas. Distinguir solicitud pendiente de inscripción confirmada.

### 5.4. Formularios inteligentes y progresivos

| Formulario | Mejora propuesta |
|---|---|
| Registro de voluntario | Pasos breves y validaciones contextuales |
| Registro de organización | Separar acceso e información institucional |
| Creación de oportunidad | Información general → ubicación, fecha y disponibilidad → revisión → publicación/confirmación |
| Registro de donación | Bienes → información → imágenes → confirmación |
| Edición de perfil público | Secciones y previsualización |
| Calificaciones | Estrellas y comentarios |

Mostrar progreso, permitir regresar conservando datos y presentar errores cerca del campo. No dividir innecesariamente formularios cortos. Mantener validaciones del backend.

### 5.5. Seguimiento mediante líneas de tiempo

Representar estados e historiales existentes en donaciones, inscripciones, oportunidades y verificación institucional. Ejemplo ilustrativo de donación: ofrecida → aceptada → entrega coordinada → recibida. Mostrar solamente los estados y fechas respaldados por los datos reales; contemplar ramas alternativas como rechazo o cancelación cuando correspondan.

### 5.6. Inicio diferenciado por rol

| Rol | Enfoque |
|---|---|
| Voluntario | Descubrimiento y participación |
| Organización | Gestión, planificación y seguimiento |
| Administrador | Supervisión y resolución de tareas |
| Visitante web | Descubrimiento de organizaciones y participación comunitaria |

## 6. Hoja de ruta de implementación

Orden aprobado como guía de trabajo. Antes de modificar una pantalla, verificar el inventario real del repositorio y las dependencias. Priorizar mejoras de mayor impacto dentro del plazo; diferir las que no resulten viables, dejando constancia y acordándolo con el usuario.

### Fase 0. Fundamentos del diseño

Establecer base visual y técnica. Revisar especialmente `mobile/App.js`, que en la revisión inicial utiliza `currentScreen`, y preservar retornos y navegación por rol. No migrar el sistema de navegación sin evaluación y aprobación.

| ID | Actividad | Estado |
|---|---|---|
| 0.1 | Revisar estructura actual del frontend móvil | ⬜ Pendiente |
| 0.2 | Inventariar pantallas y componentes existentes | ⬜ Pendiente |
| 0.3 | Definir identidad visual | ⬜ Pendiente |
| 0.4 | Definir colores, tipografías y espaciados | ⬜ Pendiente |
| 0.5 | Definir componentes visuales reutilizables | ⬜ Pendiente |
| 0.6 | Analizar estrategia técnica de navegación y animaciones | ⬜ Pendiente |
| 0.7 | Crear rama de desarrollo para mejoras UI/UX | ⬜ Pendiente |
| 0.8 | Registrar capturas de referencia de la versión actual | ⬜ Pendiente |


### Fase 1. Experiencia principal del voluntario

Flujo: Inicio → Descubrir oportunidades → Explorar listado o mapa → Consultar detalle → Confirmar inscripción → Consultar estado de participación.

| ID | Actividad | Estado |
|---|---|---|
| 1.1 | Inicio del voluntario | ⬜ Pendiente |
| 1.2 | Barra de navegación inferior | ⬜ Pendiente |
| 1.3 | Tarjetas de oportunidades en dos columnas | ⬜ Pendiente |
| 1.4 | Carruseles y categorías | ⬜ Pendiente |
| 1.5 | Recomendaciones personalizadas | ⬜ Pendiente |
| 1.6 | Búsqueda de oportunidades | ⬜ Pendiente |
| 1.7 | Filtros de búsqueda | ⬜ Pendiente |
| 1.8 | Mapa interactivo | ⬜ Pendiente |
| 1.9 | Detalle de oportunidad | ⬜ Pendiente |
| 1.10 | Flujo de inscripción | ⬜ Pendiente |
| 1.11 | Confirmación de inscripción | ⬜ Pendiente |
| 1.12 | Mis inscripciones | ⬜ Pendiente |
| 1.13 | Seguimiento y cancelación de inscripciones | ⬜ Pendiente |
| 1.14 | Pruebas integrales del recorrido | ⬜ Pendiente |


### Fase 2. Funcionalidades complementarias del voluntario

| ID | Actividad | Estado |
|---|---|---|
| 2.1 | Búsqueda de organizaciones | ⬜ Pendiente |
| 2.2 | Detalle público de organizaciones | ⬜ Pendiente |
| 2.3 | Selección de organización para donar | ⬜ Pendiente |
| 2.4 | Registro de donación | ⬜ Pendiente |
| 2.5 | Confirmación de donación | ⬜ Pendiente |
| 2.6 | Mis donaciones | ⬜ Pendiente |
| 2.7 | Detalle e historial de donación | ⬜ Pendiente |
| 2.8 | Mi perfil | ⬜ Pendiente |
| 2.9 | Edición de datos personales | ⬜ Pendiente |
| 2.10 | Selección de intereses | ⬜ Pendiente |
| 2.11 | Mi reputación | ⬜ Pendiente |
| 2.12 | Calificación de organizaciones | ⬜ Pendiente |
| 2.13 | Notificaciones | ⬜ Pendiente |
| 2.14 | Pruebas integrales | ⬜ Pendiente |


### Fase 3. Experiencia de la organización

Flujo: Inicio → Crear oportunidad → Publicar → Recibir solicitudes → Gestionar participantes → Finalizar actividad → Evaluar participación. Respetar estados y transiciones permitidos.

| ID | Actividad | Estado |
|---|---|---|
| 3.1 | Inicio de la organización | ⬜ Pendiente |
| 3.2 | Barra de navegación inferior | ⬜ Pendiente |
| 3.3 | Panel de indicadores y acciones pendientes | ⬜ Pendiente |
| 3.4 | Mis oportunidades | ⬜ Pendiente |
| 3.5 | Creación guiada de oportunidades | ⬜ Pendiente |
| 3.6 | Edición de oportunidades | ⬜ Pendiente |
| 3.7 | Publicación y confirmación | ⬜ Pendiente |
| 3.8 | Gestión del ciclo de vida de oportunidades | ⬜ Pendiente |
| 3.9 | Gestión de inscripciones | ⬜ Pendiente |
| 3.10 | Aceptación y rechazo de voluntarios | ⬜ Pendiente |
| 3.11 | Consulta del perfil del voluntario | ⬜ Pendiente |
| 3.12 | Registro de participación y asistencia | ⬜ Pendiente |
| 3.13 | Calificación de voluntarios | ⬜ Pendiente |
| 3.14 | Donaciones recibidas | ⬜ Pendiente |
| 3.15 | Detalle y gestión de donaciones | ⬜ Pendiente |
| 3.16 | Mi organización | ⬜ Pendiente |
| 3.17 | Mi reputación | ⬜ Pendiente |
| 3.18 | Estadísticas | ⬜ Pendiente |
| 3.19 | Notificaciones | ⬜ Pendiente |
| 3.20 | Acceso a la gestión del perfil público | ⬜ Pendiente |
| 3.21 | Pruebas integrales | ⬜ Pendiente |


### Fase 4. Experiencia del administrador

| ID | Actividad | Estado |
|---|---|---|
| 4.1 | Inicio del administrador | ⬜ Pendiente |
| 4.2 | Barra de navegación administrativa | ⬜ Pendiente |
| 4.3 | Gestión de organizaciones | ⬜ Pendiente |
| 4.4 | Detalle de organizaciones pendientes | ⬜ Pendiente |
| 4.5 | Aprobación y rechazo de organizaciones | ⬜ Pendiente |
| 4.6 | Anulación de registros inválidos | ⬜ Pendiente |
| 4.7 | Gestión de usuarios | ⬜ Pendiente |
| 4.8 | Bloqueo y rehabilitación de cuentas | ⬜ Pendiente |
| 4.9 | Gestión de tipos de actividad | ⬜ Pendiente |
| 4.10 | Moderación de perfiles públicos | ⬜ Pendiente |
| 4.11 | Estadísticas globales | ⬜ Pendiente |
| 4.12 | Pruebas integrales | ⬜ Pendiente |


### Fase 5. Autenticación y acceso

Trabajar luego de definir la estética principal para reflejar la identidad del producto.

| ID | Actividad | Estado |
|---|---|---|
| 5.1 | Pantalla de inicio de sesión | ⬜ Pendiente |
| 5.2 | Selección de rol | ⬜ Pendiente |
| 5.3 | Registro de voluntario | ⬜ Pendiente |
| 5.4 | Registro de organización | ⬜ Pendiente |
| 5.5 | Confirmaciones de registro | ⬜ Pendiente |
| 5.6 | Estado de verificación institucional | ⬜ Pendiente |
| 5.7 | Recuperación de contraseña | ⬜ Pendiente |
| 5.8 | Restablecimiento de contraseña | ⬜ Pendiente |
| 5.9 | Transición hacia inicio de cada rol | ⬜ Pendiente |
| 5.10 | Cierre y expiración de sesión | ⬜ Pendiente |
| 5.11 | Pruebas integrales | ⬜ Pendiente |


### Fase 6. Portal web público

Flujo: Conocer → Explorar → Descubrir organizaciones → Encontrar oportunidades. Verificar las rutas y funcionalidades existentes antes de proponer cambios.

| ID | Actividad | Estado |
|---|---|---|
| 6.1 | Página principal | ⬜ Pendiente |
| 6.2 | Encabezado y navegación | ⬜ Pendiente |
| 6.3 | Presentación institucional del proyecto | ⬜ Pendiente |
| 6.4 | Directorio de organizaciones | ⬜ Pendiente |
| 6.5 | Búsqueda y filtros | ⬜ Pendiente |
| 6.6 | Tarjetas de organizaciones | ⬜ Pendiente |
| 6.7 | Perfiles institucionales públicos | ⬜ Pendiente |
| 6.8 | Presentación de oportunidades públicas | ⬜ Pendiente |
| 6.9 | Registro de voluntarios desde la web | ⬜ Pendiente |
| 6.10 | Diseño responsive | ⬜ Pendiente |
| 6.11 | Transiciones y microinteracciones web | ⬜ Pendiente |
| 6.12 | Pruebas integrales | ⬜ Pendiente |


### Fase 7. Editor web de perfiles institucionales

Actualización del 12/12/2026: las 11 actividades funcionales de esta fase se encuentran aprobadas en el entorno local. La documentación de cierre y la revisión Git se registran en la sección 12.

Conservar plantillas controladas, contenido al cambiar de plantilla y restricciones de edición y publicación.

| ID | Actividad | Estado |
|---|---|---|
| 7.1 | Acceso de organizaciones | ✅ Completada (MF-04.7) |
| 7.2 | Inicio del espacio de edición | ✅ Completada (MF-04.7) |
| 7.3 | Edición de información institucional | ✅ Completada (MF-04.7) |
| 7.4 | Gestión de imágenes, portada y logo | ✅ Completada (MF-04.7) |
| 7.5 | Gestión de secciones | ✅ Completada (MF-04.7) |
| 7.6 | Selección de plantillas | ✅ Completada (MF-04.7) |
| 7.7 | Previsualización | ✅ Completada (MF-04.7) |
| 7.8 | Publicación del perfil | ✅ Completada (MF-04.7) |
| 7.9 | Gestión de estados del perfil | ✅ Completada (MF-04.7) |
| 7.10 | Confirmaciones y mensajes | ✅ Completada (MF-04.7) |
| 7.11 | Pruebas integrales | ✅ Completada (MF-04.7) |


### Fase 8. Integración y validación final

| ID | Actividad | Estado |
|---|---|---|
| 8.1 | Revisión de consistencia visual global | ⬜ Pendiente |
| 8.2 | Revisión de navegación por roles | ⬜ Pendiente |
| 8.3 | Revisión de transiciones | ⬜ Pendiente |
| 8.4 | Revisión de estados de carga, error y vacío | ⬜ Pendiente |
| 8.5 | Pruebas de accesibilidad | ⬜ Pendiente |
| 8.6 | Pruebas de rendimiento | ⬜ Pendiente |
| 8.7 | Pruebas de regresión funcional | ⬜ Pendiente |
| 8.8 | Pruebas sobre dispositivos Android | ⬜ Pendiente |
| 8.9 | Pruebas responsive del portal | ⬜ Pendiente |
| 8.10 | Comparación visual antes y después | ⬜ Pendiente |
| 8.11 | Evaluación de usabilidad | ⬜ Pendiente |
| 8.12 | Documentación de mejoras realizadas | ⬜ Pendiente |
| 8.13 | Preparación de demostración final | ⬜ Pendiente |

## 7. Metodología de trabajo para cada interfaz

1. Consultar el plan maestro.
2. Revisar código actual y dependencias.
3. Analizar funcionalidades, requisitos y pruebas relacionadas.
4. Obtener una captura del estado actual.
5. Identificar problemas visuales y de usabilidad.
6. Proponer mejoras visuales concretas.
7. Proponer mejoras de navegación e interacción.
8. Elaborar diseño de referencia o mockup cuando convenga.
9. Evaluar y aprobar la propuesta conjuntamente.
10. Identificar archivos a modificar.
11. Implementar modificaciones y explicar el código.
12. Ejecutar la aplicación y comprobar resultados.
13. Realizar ajustes visuales e interactivos.
14. Ejecutar pruebas funcionales y de regresión.
15. Registrar capturas del resultado.
16. Actualizar hoja de ruta.
17. Realizar commit correspondiente (con autorización cuando corresponda).
18. Continuar con la siguiente interfaz.

No avanzar a la siguiente interfaz sin aprobación y validación de la anterior. No declarar pruebas ejecutadas sin evidencia.

## 8. Criterios de finalización por interfaz

- [ ] Diseño visual actualizado
- [ ] Identidad visual consistente
- [ ] Jerarquía de información adecuada
- [ ] Componentes reutilizables
- [ ] Navegación intuitiva
- [ ] Transiciones apropiadas
- [ ] Microinteracciones funcionales
- [ ] Acciones principales identificables
- [ ] Estados de carga adecuados
- [ ] Estados sin información adecuados
- [ ] Mensajes de error claros
- [ ] Confirmaciones claras
- [ ] Accesibilidad
- [ ] Rendimiento satisfactorio
- [ ] Funcionalidades originales conservadas
- [ ] Pruebas satisfactorias
- [ ] Captura del antes y después
- [ ] Aprobación del equipo

Aplicar los criterios pertinentes y justificar los no aplicables. Mantener trazabilidad con RNF-03 (interfaz clara e intuitiva), RNF-10 (mensajes claros), RNF-11 (rendimiento), RNF-13 (responsive), RNF-15 (accesibilidad web) y otros requisitos relacionados. Consultar el plan vigente de pruebas v2.1 (96 casos en esa versión) y las actualizaciones posteriores si existen. Considerar CA-03 (mapa), CA-07 (navegación), CA-09 (usabilidad) y CA-17 (responsive), según corresponda. No confundir pruebas internas con validación externa. Comparar pasos, tiempos y errores antes/después cuando sea posible; registrar resultados reales, no estimaciones como evidencia.

## 9. Gestión del progreso

| Estado | Significado |
|---|---|
| ⬜ Pendiente | No iniciada |
| 🔍 En análisis | Revisión de implementación |
| 🎨 En diseño | Elaboración de propuesta |
| 🟡 En implementación | Modificación de archivos |
| 🔵 En pruebas | Validación del resultado |
| ✅ Completada | Implementada, probada y aprobada |
| ⚠️ Bloqueada | Existe una dificultad que impide continuar |
| ⏸️ Diferida | Se decidió tratar posteriormente |

## 10. Instrucciones permanentes

Consultar el archivo complementario `Instrucciones_Mejoras_UI_UX.txt` junto con este plan al iniciar o retomar cualquier actividad. Los acuerdos generales se encuentran aprobados; las decisiones de implementación de cada interfaz requieren evaluación específica.

## 11. Estado inicial y registro de avances

La tabla siguiente es la línea base histórica del 29/11/2026; no representa el avance actual. La actualización de MF-04.7 se registra en la sección 12. No se han reconciliado los estados de las demás fases con sus registros más recientes.

| Fase | Progreso inicial |
|---|---|
| 0 — Fundamentos del diseño | 0 % |
| 1 — Experiencia principal del voluntario | 0 % |
| 2 — Funcionalidades complementarias del voluntario | 0 % |
| 3 — Experiencia de la organización | 0 % |
| 4 — Experiencia del administrador | 0 % |
| 5 — Autenticación y acceso | 0 % |
| 6 — Portal web público | 0 % |
| 7 — Editor web de perfiles institucionales | 0 % |
| 8 — Integración y validación final | 0 % |

Los porcentajes se refieren exclusivamente a esta campaña, no al avance funcional del PFC. La inspección preliminar del repositorio no equivale a un inventario ni a una validación completa.

**Próximo paso registrado al inicio (29/11/2026):** Fase 0, fundamentos y diagnóstico inicial; luego Inicio del Voluntario y su recorrido hacia búsqueda, mapa, detalle e inscripción. Para el próximo paso de MF-04.7, consultar la sección 12.

### Registro de decisiones y evidencias (actualizar al cerrar cada actividad)

| Fecha | ID | Cambio y decisión | Archivos / commit | Pruebas y evidencias | Estado / pendientes |
|---|---|---|---|---|---|
| 29/11/2026 | General | Aprobación de acuerdos y hoja de ruta inicial | Sin cambios de código | No ejecutadas en esta campaña | Pendiente Fase 0 |

### Referencias del proyecto

- Repositorio: https://github.com/NicoMora04/codigo_pfc (verificar rama y versión de trabajo).
- Documento técnico 2.0, SC-01 y arquitectura multicliente.
- Documento técnico 2.4.2, mejoras transversales y control de cambios.
- Plan de pruebas y criterios de aceptación v2.1 y actualizaciones vigentes.
- Mockups_Interfaces_SC_01.html, referencia visual histórica, no código productivo.
- Instrucciones generales del proyecto.

Los documentos establecen el comportamiento esperado; el repositorio representa la implementación. Si hay divergencias, registrarlas y resolverlas antes de modificar funcionalidades.


## 12. Actualización de cierre MF-04.7 — 12/12/2026

Esta actualización es específica del constructor de perfiles institucionales (Fase 7) y sus integraciones web. No sustituye una versión más reciente del plan que el equipo pueda tener localmente ni altera la EDT o la línea base formal del PFC.

| Hito | Estado | Evidencia |
|---|---|---|
| MF-04.7.A–E | ✅ Completado | Motor modular, 28 bloques, cuatro plantillas, editor guiado y avanzado, refinamientos aprobados |
| MF-04.7.F.1–F.7 | ✅ Completado | Persistencia, publicación, directorio, oportunidades, retirada y compatibilidad; F.4–F.7 18/18 manuales |
| MF-04.7.F.8 | ✅ Completado | 1418 Jest, 617 Vitest, 102 configuración, 133 regresión perfiles, 16 integración PostgreSQL; 10/10 manuales; manifiesto aprobado |
| MF-04.7.G.1 | ✅ Completado | Respaldo restaurado, auditorías 8/8 documentos y 10/10 recursos, activación y arranque habitual aprobados |
| MF-04.7.G.2 | 🔵 En cierre | Registro documental preparado; revisión Git, autorización de commit y push pendientes |

El JS inicial se redujo de 945,29 a 687,72 kB (27,25 %); el CSS inicial de 203,13 a 111,06 kB (45,33 %). Se mantiene una advertencia de tamaño de fragmento como mejora futura. Se validó una conversión autorizada y publicación modular en la base habitual, conservando las otras tres publicaciones legadas. El arranque habitual mediante npm start y npm run dev fue aprobado; /api/health respondió HTTP 200. La activación es local y no supone un despliegue externo.

**Trazabilidad detallada:** consultar `Cierre_Tecnico_MF04_7.md`. Los resultados automatizados son conteos de ejecutores, no casos únicos del plan formal ni evidencia de validación externa.

**Próximo paso de MF-04.7:** verificar los cambios del repositorio, incorporar los documentos de cierre y acordar commit y push.


## 13. Actualización MF-04.8 — 13/12/2026

Esta actualización conserva el historial de la sección 12. El cierre Git de MF-04.7 se registró en la rama `feature/mejoras-ui-ux`, referencia previa `ff9f144cb86f21ea08fef355b5c9a8dc1696287a` (rama y HEAD verificados en G.7.1). No se declara cierre Git de MF-04.8.

| ID | Estado | Resultado |
|---|---|---|
| MF-04.8.A–C | ✅ Completadas | Creación modular directa, publicación versionada, retirada, republicación, protección de cambios. |
| MF-04.8.D.1–D.5 | ✅ Completadas | Importación explícita Android/web al borrador, identidad publicada en Android, consentimiento de contactos, 6/6 recorridos manuales. |
| MF-04.8.E/F | ✅ Completadas funcionalmente | 28/28 comprobaciones iniciales; simplificación de donaciones; biblioteca contextual; 8/8 manuales multimedia, auditoría 21/21. Checklist EF2 separado no registrado. |
| MF-04.8.G.1–G.5 | ✅ Completadas | 2749/2749 comprobaciones por ejecutores; 68 suites Jest y 52 Vitest; integración PostgreSQL, Android, destinos y regresión específica. |
| MF-04.8.G.6 | ✅ Preparada | Documentación actualizada con resultados de G.7; incorporación pendiente de G.8. |
| MF-04.8.G.7.1–G.7.2 | ✅ Completadas | 0 diferencias en fuentes/pruebas examinadas; respaldo 31 tablas y 26 archivos verificados; auditoría habitual 7/7. |
| MF-04.8.G.7.3 | ✅ Completada | Autorización local explícita; 51/51 regresión específica, ocho nuevas comprobaciones; acumulado 2757/2757. |
| MF-04.8.G.7.4–G.7.5 | ✅ Completadas | Activación habitual en voluntariado_db, development, puerto 3000; 8/8 comprobaciones funcionales aprobadas. |
| MF-04.8.G.8 | 🔵 En cierre | Documentación final preparada; revisión de archivos, autorización de commit y push pendientes. |
| MF-04.9 | ⬜ Pendiente | Sitio institucional, descarga Android real y QR condicionado a URL pública. |
| MF-04.10 | ⬜ Pendiente | Validación integral multicliente, accesibilidad, responsive, rendimiento y cierre. |

Decisiones acordadas: la edición web no sobrescribe los datos institucionales originales móviles; Android consulta la identidad web publicada. Donaciones de bienes se gestionan en Android; no existe directorio web separado para donar. El bloque configurable mantiene enlace externo, contacto público, información, modo automático y acceso a información/descarga Android. Multimedia funciona como biblioteca común, con selección contextual desde cada bloque y reutilización de medios.

La auditoría 21/21 es del entorno aislado; la auditoría previa de la base habitual fue 7/7 recursos web y cero medios institucionales móviles comprendidos. La sincronización real con una fotografía de Android fue aprobada posteriormente en G.7.5. La regresión final incluye pruebas contenedoras y verificaciones de diferentes ejecutores; no constituye un conteo de casos formales independientes. Persiste advertencia de fragmento JS superior a 500 kB.

**Próximo paso:** G.8: incorporar documentación, revisar diff y excluir configuración móvil local, credenciales y respaldos; acordar commit y push en la rama de trabajo. MF-04.8 tiene cierre funcional local aprobado, no cierre Git confirmado. Consultar `Cierre_Tecnico_MF04_8.md` para resultados y condiciones de cierre. No avanzar a MF-04.9 hasta cerrar MF-04.8 o registrar una decisión explícita.
