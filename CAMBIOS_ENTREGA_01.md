# Entrega 01 — Finalización automática de oportunidades y reglas de cancelación

## Alcance

Esta entrega implementa el comportamiento funcional acordado para el ciclo de vida de oportunidades e inscripciones.

### Reglas implementadas

- Una oportunidad `PUBLICADA` pasa directamente a `FINALIZADA` cuando `fecha_fin` llega o queda en el pasado.
- Una oportunidad `CERRADA` manualmente pasa a `FINALIZADA` cuando alcanza `fecha_fin`.
- Una oportunidad `CANCELADA`, `BORRADOR`, `FINALIZADA` o eliminada lógicamente no es procesada por el worker.
- Al cerrar manualmente las inscripciones, las solicitudes `PENDIENTE` pasan a `RECHAZADA` y las `ACEPTADA` se conservan.
- Al finalizar automáticamente, cualquier solicitud `PENDIENTE` restante pasa a `RECHAZADA`; las `ACEPTADA`, `CANCELADA` y `RECHAZADA` conservan su estado.
- `cerrado_en` se conserva si ya existía; si la finalización automática ocurre directamente desde `PUBLICADA`, se completa en ese momento.
- `finalizado_en` se registra al completar la transición automática.
- La actualización condicional en PostgreSQL impide que dos ejecuciones simultáneas finalicen y notifiquen dos veces la misma oportunidad.
- El cierre manual de inscripciones solo se permite mientras la oportunidad siga vigente. Si ya llegó `fecha_fin`, el worker la finaliza.
- El voluntario puede cancelar una inscripción `PENDIENTE` o `ACEPTADA` únicamente mientras la oportunidad esté `PUBLICADA` y antes de `fecha_fin`, incluso si la actividad ya comenzó.
- Cuando la oportunidad está `CERRADA`, `FINALIZADA` o `CANCELADA`, no se permiten cancelaciones individuales.

## Notificaciones

- Las solicitudes pendientes rechazadas reciben una notificación con un mensaje válido tanto para cierre manual como para finalización por fecha.
- La organización recibe `OPORTUNIDAD_FINALIZADA_AUTOMATICAMENTE` y un acceso para registrar asistencia/gestionar la actividad.
- Las notificaciones se crean dentro de la misma transacción que actualiza los estados y se registran en la cola de envíos push.
- Se conserva en Mobile el soporte del tipo histórico `OPORTUNIDAD_CERRADA_AUTOMATICAMENTE` para notificaciones antiguas.

## Archivos modificados

### Backend

- `backend/src/index.js` — renombra el ciclo y los registros del worker para reflejar que ahora finaliza oportunidades.
- `backend/src/repositories/inscripcionRepository.js` — restringe la cancelación a oportunidades `PUBLICADA`; elimina la excepción de 24 horas para `CERRADA`.
- `backend/src/repositories/notificacionRepository.js` — adapta el texto de rechazo pendiente y crea la notificación de finalización automática para la organización.
- `backend/src/repositories/oportunidadRepository.js` — conserva el cierre manual, impide cerrarlo después de `fecha_fin`, busca vencidas `PUBLICADA`/`CERRADA` y agrega la transición automática a `FINALIZADA`.
- `backend/src/services/cierreOportunidadService.js` — mantiene el cierre manual transaccional y agrega la finalización automática transaccional, con rechazo de pendientes y notificaciones.
- `backend/src/services/cierreOportunidadWorker.js` — procesa oportunidades vencidas para finalizarlas directamente.
- `backend/src/utils/inscripcionRules.js` — aplica la regla de cancelación solo mientras la oportunidad está `PUBLICADA`.

### Mobile

- `mobile/App.js` — actualiza la explicación previa a enviar una inscripción.
- `mobile/src/components/detail/OpportunitySchedule.js` — cambia la etiqueta `Fin previsto` por `Fecha de finalización`.
- `mobile/src/components/notifications/notificationActions.js` — agrega la acción de registrar asistencia desde la notificación de finalización automática.
- `mobile/src/components/notifications/notificationVisuals.js` — agrega el aspecto visual de esa notificación.
- `mobile/src/screens/GestionOportunidadScreen.js` — explica que los voluntarios aceptados tampoco pueden cancelar una vez cerradas las inscripciones.
- `mobile/src/screens/OportunidadFormScreen.js` — cambia la etiqueta y el texto informativo de fecha de finalización; actualiza también el resumen del formulario.
- `mobile/src/utils/enrollmentUtils.js` — refleja la regla de cancelación y los mensajes cuando la oportunidad está cerrada o finalizada.

## Archivos agregados

- `backend/tests/cierreOportunidadService.test.js` — pruebas unitarias de transacción, notificaciones, rollback y carrera ya procesada.
- `backend/tests/cierreOportunidadWorker.test.js` — pruebas unitarias de procesamiento por lotes.
- `backend/tests/oportunidadFinalizacionAutomatica.test.js` — pruebas del contrato SQL de búsqueda y transición condicional.

## Pruebas actualizadas

- `backend/tests/actividad332EventosPostgresReal.test.js` — agrega escenarios PostgreSQL reales para finalización desde `PUBLICADA` y `CERRADA`, conservación de estados, notificaciones, concurrencia y cancelación durante una campaña ya iniciada.
- `backend/tests/f3c17ReglasNegocio.test.js` — reemplaza el límite de 24 horas por las reglas aprobadas.
- `backend/tests/inscripcionRoutes.test.js` — verifica que una oportunidad `CERRADA` no permite cancelar aunque la fecha de inicio todavía esté lejos.
- `mobile/tests/f3c17ReglasMobile.test.mjs` — actualiza las reglas y verifica la acción de la nueva notificación.
- `mobile/tests/m04EnrollmentManagement.test.mjs` — actualiza la expectativa de cancelación para oportunidades cerradas.

## Archivos eliminados

Ningún archivo fue eliminado.

## Migraciones

No se agrega una migración. La implementación reutiliza `cerrado_en`, `finalizado_en`, `notificacion.id_oportunidad` y la restricción única existente para notificaciones por oportunidad.

## Validación realizada en el entorno de preparación

- `node --check` sobre todos los archivos JavaScript de Backend modificados y pruebas nuevas: correcto.
- Pruebas Mobile dirigidas (`f3c17ReglasMobile` y `m04EnrollmentManagement`): 22/22 aprobadas.
- Pruebas Mobile completas disponibles sin dependencias externas: 453/453 aprobadas.
- La prueba `mobile/tests/apiClientIntegration.test.mjs` no pudo iniciarse en este entorno aislado porque no está instalado `axios`; el ZIP de código no incluye `node_modules`.
- Las pruebas Jest de Backend y las pruebas de integración PostgreSQL no se ejecutaron en este entorno aislado porque no contiene las dependencias instaladas ni la base `codigo_pfc_test`. Deben ejecutarse en el equipo de desarrollo.

## Importante al incorporar

- Extraer el ZIP sobre la raíz del repositorio para conservar las rutas `backend/` y `mobile/`.
- No reemplazar `backend/package-lock.json`: se excluyó deliberadamente para preservar el cambio local generado al instalar dependencias en la nueva PC.
- No se modificaron `package.json`, configuraciones de entorno ni archivos `.env`.
