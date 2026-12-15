# Entrega 02 — Acceso contextual a la gestión de oportunidades

**Proyecto:** GeoVolunteer  
**Alcance:** Mobile Android — pantalla «Mis oportunidades» de la organización.  
**Versión:** 2 (actualiza y reemplaza la primera versión de Entrega 02).  
**Tipo de cambio:** mejora de navegación e interacción.

## 1. Comportamiento aprobado e implementado

El botón **Gestionar** de cada tarjeta abre un Bottom Sheet contextual. El menú siempre ofrece «Ver detalle» y presenta una segunda opción de acuerdo con el estado de la oportunidad.

| Estado | Primera opción | Segunda opción | Destino de la segunda opción |
|---|---|---|---|
| BORRADOR | Ver detalle | Gestionar oportunidad | Abre la pestaña **Gestión**, donde se puede editar, publicar o eliminar el borrador. |
| PUBLICADA | Ver detalle | Gestionar inscripciones | Abre directamente la gestión de inscripciones. |
| CERRADA | Ver detalle | Gestionar inscripciones | Abre directamente la gestión de inscripciones. |
| FINALIZADA | Ver detalle | Gestionar participación | Abre directamente la gestión de participantes para registrar asistencia y calificar, según las funciones disponibles. |
| CANCELADA | Ver detalle | Gestionar oportunidad | Abre la pestaña **Gestión**, donde se encuentra la opción de eliminar la oportunidad. |

El Bottom Sheet **no ejecuta operaciones destructivas ni modifica estados**. Solo permite navegar a la sección correspondiente. Las operaciones se realizan dentro de la pantalla de gestión existente, con sus confirmaciones y validaciones.

El contenido principal de la tarjeta continúa abriendo el detalle. El botón inferior conserva el texto «Gestionar».

## 2. Navegación de retorno

### Acceso a inscripciones desde el listado

1. Desde «Mis oportunidades», seleccionar «Gestionar» y luego «Gestionar inscripciones» o «Gestionar participación».
2. Se abre la pantalla de gestión de participantes.
3. Al volver, se muestra el detalle de esa oportunidad con la pestaña **Participación** seleccionada.
4. Al volver nuevamente, se regresa a «Mis oportunidades», conservando el contexto y la posición del listado.

### Acceso a la gestión general de la oportunidad

1. Desde «Mis oportunidades», seleccionar «Gestionar» y luego «Gestionar oportunidad».
2. Se abre el detalle de la oportunidad directamente en la pestaña **Gestión**.
3. Allí se muestran las acciones permitidas por el estado: para BORRADOR, editar/publicar/eliminar; para CANCELADA, eliminar.
4. «Ver detalle» sigue abriendo la pestaña **Información**.

## 3. Archivos modificados

### `mobile/App.js`

- `abrirDetalleOportunidadOrg` acepta una pestaña inicial opcional, validada contra las pestañas permitidas.
- Se conecta el nuevo callback `onGestionarOportunidadDesdeListado` para abrir el detalle en la pestaña **Gestión**.
- Se conserva el contexto de origen y la posición del listado para el retorno.

### `mobile/src/screens/MisOportunidadesScreen.js`

- Recibe y mantiene actualizado el callback para gestionar la oportunidad desde el listado.
- Conecta ese callback con el Bottom Sheet.
- Ajusta la indicación de accesibilidad del botón «Gestionar» para describir las opciones contextuales.

### `mobile/src/utils/organizationOpportunityUtils.js`

- Incorpora `opportunityCardManagementAction`, que centraliza la segunda acción del menú según el estado.
- No cambia las reglas de negocio ni las acciones permitidas por el Backend.

## 4. Archivos agregados

### `mobile/src/components/opportunities/OrganizationOpportunityActionsSheet.js`

- Bottom Sheet contextual con «Ver detalle» y la acción secundaria correspondiente al estado.
- Reutiliza los componentes visuales y tokens existentes.
- Ejecuta la navegación después de cerrar el Bottom Sheet.
- No realiza directamente acciones como eliminar, publicar o cancelar.

### `mobile/tests/organizationOpportunityCardActions.test.mjs`

- Verifica la separación entre el acceso al detalle y el botón «Gestionar».
- Comprueba la acción contextual para los cinco estados conocidos y para un estado desconocido.
- Comprueba que «Gestionar oportunidad» abre la pestaña **Gestión**.
- Conserva las pruebas del retorno a **Participación** y luego al listado.

## 5. Archivos eliminados

Ninguno.

## 6. Archivos y componentes sin cambios funcionales

- Backend, endpoints, servicios y reglas de negocio.
- PostgreSQL y migraciones.
- `package.json` y `package-lock.json`.
- Operaciones existentes de editar, publicar, eliminar, gestionar inscripciones y registrar participación. Se reutilizan desde la pestaña **Gestión** o **Participación**.

## 7. Validaciones realizadas en el entorno de preparación

- Pruebas focalizadas `organizationOpportunityCardActions.test.mjs`: **5/5 aprobadas**.
- Verificación sintáctica con `node --check` de `App.js`, `MisOportunidadesScreen.js`, `OrganizationOpportunityActionsSheet.js` y `organizationOpportunityUtils.js`: sin errores.
- La batería completa de Mobile y la validación visual en Android quedan pendientes de ejecutar en el equipo del proyecto.

## 8. Validación manual pendiente en Android

1. En una oportunidad BORRADOR, abrir «Gestionar» y verificar «Ver detalle» y «Gestionar oportunidad».
2. Elegir «Gestionar oportunidad» y verificar que abre la pestaña **Gestión** con Editar, Publicar y Eliminar borrador.
3. Volver al listado y elegir «Ver detalle»; comprobar que abre **Información**.
4. En una oportunidad CANCELADA, verificar que «Gestionar oportunidad» abre **Gestión** y que la eliminación requiere la confirmación existente.
5. En una oportunidad PUBLICADA, verificar el acceso directo a «Gestionar inscripciones».
6. Repetir para CERRADA y FINALIZADA; en esta última, comprobar el registro de asistencia y la calificación.
7. Desde gestión de inscripciones, volver y comprobar el detalle en **Participación**; volver otra vez y comprobar el listado en la posición anterior.
8. Confirmar que el menú no elimina, publica, cancela ni modifica oportunidades por sí mismo.

La entrega no se considera cerrada hasta completar las pruebas automatizadas en el equipo del proyecto y la validación manual en Android.
