# Cierre técnico MF-04.8 — Publicación e integración institucional

**Proyecto:** Voluntariado Geolocalizado (GeoVoluntario) — PFC, Ingeniería Informática, FICH-UNL.\
**Fecha:** 13/12/2026.\
**Rama de trabajo:** `feature/mejoras-ui-ux` (referencia previa `ff9f144`); rama y HEAD verificados en G.7.1; commit final de MF-04.8 pendiente.\
**Estado:** implementación, regresión y activación local habitual aprobadas; registro Git pendiente (G.8). No constituye una declaración de despliegue externo.

## 1. Alcance y decisiones

Se conserva la arquitectura multicliente de SC-01: Android React Native/Expo, portal React/Vite, backend Express compartido y PostgreSQL. El perfil original de Android y el documento web versionado tienen finalidades diferentes: la sincronización explícita importa datos compatibles al borrador web, sin publicar ni sobrescribir automáticamente los datos originales móviles. Las consultas públicas de Android proyectan la identidad web publicada cuando la integración está habilitada; al retirar la publicación recuperan el comportamiento institucional original. No se incorporan pagos web, iOS ni una segunda API.

| ID | Resultado de implementación y validación |
|---|---|
| A | Creación modular directa y transaccional con cuatro plantillas; recuperación frente a respuesta perdida y concurrencia. 153/153 Node, 17/17 integración PostgreSQL, 44/44 frontend informados en la etapa A; 10/10 manuales. |
| B | Ciclo de guardado, previsualización, publicación, retirada y republicación; 12/12 manuales. |
| C | Protección de salida con cambios pendientes, incluyendo navegación, recarga y retroceso. 12/12 manuales tras correcciones; regresión web de etapa 629/629. |
| D.1–D.4 | Identidad publicada en consultas móviles, copia de medios institucionales, importación explícita desde Android y web; revisión y huella de origen, consentimiento individual de contactos, conservación de estilo y recursos. |
| D.5 | Seis recorridos manuales aprobados; retirada y republicación verificadas. 696/696 comprobaciones automatizadas de etapa (174 Node, 14 integración PostgreSQL, 463 Android y 45 web). |
| E/F.1 | Auditoría de destinos del portal y 28 tipos de bloques, nuevo contrato de donaciones; 254/254 comprobaciones automatizadas y 28/28 manuales de la primera entrega. |
| E/F.2 | Por decisión de usabilidad del usuario se retiran tarjeta de donación duplicada, directorio específico y pantallas intermedias. Se conserva el bloque Donaciones con cinco modalidades; GeoVoluntario remite a información/descarga Android. 66/66 comprobaciones y compilación aprobadas. No consta checklist manual separado de las cinco comprobaciones EF2. |
| E/F.3 | Diagnóstico multimedia y asociación efectiva de referencias. 14/14 Node, 51/51 Vitest. Se detectan cinco recursos legados ausentes en almacenamiento aislado. |
| E/F.4 | Se sustituye la asignación desde biblioteca por selección contextual: reutilizar o cargar desde logo, portada, galería u otros bloques; biblioteca independiente, habilitación explícita de recurso oculto. 18/18 Node, 57/57 Vitest y 8/8 manuales. |
| G.1–G.5 | Regresión acumulada aprobada (sección 2). |
| G.6 | Documentación de cierre actualizada con evidencia de G.7; incorporación y revisión Git pendientes. |
| G.7.1–G.7.5 | Verificación de fuentes, respaldo restaurado, 51/51 comprobaciones específicas, activación habitual y 8/8 validaciones manuales aprobadas. |
| G.8 | Documentación final preparada; revisión de archivos, commit y push pendientes. |

Las cifras por etapa son antecedentes reportados en la conversación, no deben sumarse a la regresión final. D.5 se verificó con Android físico y el portal aislado. No se afirma validación externa del stakeholder.

## 2. Registro consolidado de validaciones de cierre

| Ejecutor | Aprobadas / reportadas | Observaciones |
|---|---:|---|
| Jest backend | 1419/1419 | 68 suites; ejecución en copia aislada |
| Node regresión específica | 189/189 | MF046a, MF047 y MF048, repositorio |
| HTTP/PostgreSQL | 31/31 | 17 + 7 + 7, incluye 3 pruebas contenedoras y 28 subpruebas; copia aislada |
| Android Node | 463/463 | Repositorio |
| Node destinos web | 6/6 | Ausencia de rutas eliminadas y destinos válidos |
| Vitest web | 641/641 | 52/52 suites, `--maxWorkers=2`, 379,21 s |
| **Subtotal regresión G.1–G.5** | **2749/2749** | **100 %, sin fallos finales** |
| Nuevos escenarios de autorización G.7.3 | 8/8 | Dentro de 37/37 Node y 14/14 HTTP/PostgreSQL; 43 comprobaciones repetidas no se suman |
| **Total consolidado por ejecutores** | **2757/2757** | **100 %, sin fallos finales** |

Evidencia: salidas PowerShell del 13/12/2026 `Texto pegado(20261213-150659).txt`, `Texto pegado (2)(20261213-151120).txt` y `Texto pegado(20261213-152843).txt`. La primera ejecución web registró 640/641: prueba de video obsoleta tras EF4; se corrigió el recorrido sin restituir el botón eliminado. La siguiente registró 639/641: dos esperas agotadas con el estado de carga de Studio. Se ajustó la espera localizada y el límite de concurrencia sin eliminar aserciones; la última ejecución aprobó las 641. El cambio no demuestra por sí solo tiempos de carga de producción.

La suma consolidada de 2757 representa comprobaciones reportadas, no casos independientes del plan formal de aceptación. No se equipara al porcentaje de requisitos del PFC. Los registros de errores 404 y fallos simulados pertenecen a escenarios aprobados. Persisten advertencias de React en fixtures, jsdom y Node MODULE_TYPELESS_PACKAGE_JSON. G.7.1 confirmó cero diferencias de hash en los archivos de `src` y `tests` del repositorio examinados contra la copia aislada. Tras el parche G.7.3 se copió el único archivo funcional modificado y se repitieron las integraciones afectadas (14/14). No se afirma una nueva regresión general posterior al parche de autorización.

## 3. Multimedia: persistencia, recuperación y respaldo

La imagen seleccionada desde Android se sube al backend. PostgreSQL registra referencias y metadatos; los archivos se conservan en almacenamiento del servidor. La sincronización copia medios institucionales a recursos versionados independientes y reutiliza contenido compatible propio. La publicación determina las referencias accesibles al público; un borrador no debe exponer archivos privados. No se necesitan las fotografías originales en el dispositivo que consulta la página.

En el entorno aislado `codigo_pfc_test`, la auditoría inicial detectó 15/20 recursos disponibles, 5 faltantes legados de Asociación, 0 inválidos. Se hallaron cuatro copias exactas en el proyecto habitual y se restauraron sin sobrescritura mediante `mf048_recuperar_legados.cjs`. El quinto identificador, anteriormente sin asignar, no aparece en el inventario final; no se afirma que se haya recuperado su archivo. El inventario cambió durante las ediciones. La auditoría definitiva confirmó **21/21 disponibles, 0 faltantes, 0 inválidos** y el usuario aprobó las ocho comprobaciones manuales. No se copia la base de pruebas ni sus medios a la habitual.

Procedimiento operativo: respaldar conjuntamente PostgreSQL, `backend/uploads` y `backend/private-media` (y cualquier ruta externa efectiva si se configura); conservar fuera de Git, con acceso restringido. Detener escrituras durante el respaldo consistente. Verificar catálogo del dump, restauración en una base independiente y archivos mediante inventario y hashes. Para una incidencia, auditar referencias y archivos en el entorno afectado; recuperar solamente archivos exactos verificados, nunca sustituir por coincidencia aproximada; si no existe copia, sustituir/quitar la referencia mediante edición explícita y publicación. La herramienta de recuperación entregada se restringe al entorno de pruebas; no ejecutarla sobre la base habitual sin adaptación revisada. No borrar archivos históricos referenciados por versiones. Los respaldos deben incluir tanto las fotos institucionales móviles como los recursos web.

## 4. Rendimiento y compilación

| Medición por manifiesto | MF-04.7 cierre | EF4 |
|---|---:|---:|
| JS inicial minificado (kB) | 687,72 | 742,30 |
| CSS inicial (kB) | 111,06 | 110,73 |
| JS inicial gzip EF4 (kB) | — | 212,37 |
| JS editor acumulado EF4 (kB) | — | 927,32 |

Incremento JS inicial respecto de MF-04.7: 7,94 %. Compilación EF4 en 2,78 s, manifiesto F.8 aprobado; no incluye rutas privadas ni constructor en imports estáticos iniciales. Las pruebas corregidas después de EF4 no modifican el código de producción. Persiste advertencia de fragmento mayor a 500 kB. Medición de experiencia real y optimización adicional reservadas a MF-04.10; no confundir tamaño de paquete con latencia de usuario.

## 5. Activación habitual G.7 (aprobada)

### G.7.1 y G.7.2 — Verificación y respaldo

Rama `feature/mejoras-ui-ux`, HEAD `ff9f144`; comparación de `src` y `tests` con la copia aislada: 0 diferencias. Con los servicios detenidos se generó y verificó un respaldo de `voluntariado_db` (código de resultado 0): dump de 178251 bytes, 31 tablas públicas con conteos iguales tras restaurar, 20 archivos de uploads y 6 de private-media con verificación SHA-256. Carpeta local: `%LOCALAPPDATA%/GeoVoluntario/Respaldos/MF048_G7_20261213153704984`; base independiente: `voluntariado_restore_mf048_20261213153704984`. No subir respaldos al repositorio. Auditoría habitual previa: 7/7 recursos web, 0 faltantes, 0 inválidos; 0 medios institucionales móviles comprendidos en esa auditoría. No equivale a una auditoría exhaustiva de versiones históricas ni a una comparación fila por fila.

### G.7.3 — Autorización

Se incorporó el parche `PFC_MF04_08_G7_Activacion_Local.zip`, que modifica `backend/src/services/identidadInstitucionalPublicada.js` e incorpora `backend/scripts/mf048g7_activacion_regresion.cjs`. Se conserva la autorización de `codigo_pfc_test` en modo test. La base habitual exige `voluntariado_db`, modo development, host PostgreSQL local y permisos explícitos de integración, constructor local, activación MF048 e identidad pública. La sincronización exige adicionalmente su indicador de escritura. Producción, bases ajenas, restauración y host remoto o ausente quedan bloqueados para la activación habitual. Regresión específica: 37/37 (8 nuevas, 29 repetidas); integración PostgreSQL: 7/7 lectura y 7/7 sincronización (repetidas). Total de ejecución G.7.3: 51/51.

### G.7.4 — Habilitación

El primer control detectó variables de entorno temporales prevaleciendo sobre `.env` (`codigo_pfc_test`, `test`); se detuvo el inicio, se eliminaron las variables de la sesión y se repitió el control. Resultado confirmado: `voluntariado_db`, `development`, puerto 3000, identidad pública y sincronización verdaderas; mensaje `ACTIVACION VERIFICADA`. `npm start` inició backend y procesadores habituales. Indicadores locales: `MF046A_INTEGRACION=true`, `MF046A_ACTIVAR_BASE_LOCAL=true`, `MF047_ACTIVAR_MODULAR_LOCAL=true`, `MF048_ACTIVAR_BASE_LOCAL=true`, `MF048_IDENTIDAD_PUBLICA=true`, `MF048_SINCRONIZACION=true`. Frontend habitual: `VITE_PERFILES_VERSIONADOS=true`, `VITE_MF048_SINCRONIZACION=true`, `VITE_API_URL=/api`. No publicar secretos ni configuración local en Git. No se transfirieron perfiles de prueba ni se requirieron migraciones nuevas.

### G.7.5 — Validación funcional habitual

El usuario reportó 8/8 comprobaciones aprobadas el 13/12/2026, sin observaciones:

| ID | Comprobación | Resultado |
|---|---|---|
| 1 | Inicio, directorio y oportunidades | Aprobada |
| 2 | Conservación de contenidos, diseños e imágenes de perfiles existentes | Aprobada |
| 3 | Acceso al constructor desde Mi perfil | Aprobada |
| 4 | Disponibilidad de sincronización en Android y web | Aprobada |
| 5 | Fotografía subida desde Android e importada al borrador web | Aprobada |
| 6 | Privacidad de borrador y conservación del diseño | Aprobada |
| 7 | Publicación explícita e identidad actualizada en web y Android | Aprobada |
| 8 | Acceso a oportunidades, inscripciones y donaciones | Aprobada |

La activación corresponde al entorno local habitual de desarrollo, no a producción ni a validación externa. Ante una incidencia, deshabilitar los indicadores nuevos y reiniciar servicios; ello no revierte escrituras ya confirmadas. Una restauración de datos requiere decisión separada, respaldo actualizado y procedimiento de recuperación controlado.

## 6. Repositorio y trazabilidad

Rama y HEAD previos verificados. Pendiente G.8: comprobar estado final y diff preparado; confirmar que la configuración móvil local habitual quede fuera del commit; excluir `.env`, certificados privados, respaldos, fotos de prueba, compilaciones y credenciales. Incorporar documentos a `docs/mejoras-ui-ux/`, revisar archivos preparados y solicitar autorización de commit/push. No merge a main sin decisión explícita.

Entregas: A Creación Modular, C Protección Salida, D Sincronización Completa, EF Donaciones Destinos, EF2 Simplificación Donaciones, EF3 Multimedia, EF4 Multimedia Contextual (manifiesto corregido), G7 Activación Local. EF4 tuvo un primer rechazo de hash del instalador, sin cambios aplicados; el ZIP corregido verificó e incorporó ocho archivos.

Trazabilidad: RNF-03, RNF-10, RNF-11, RNF-13, RNF-15 y criterios pertinentes de navegación/usabilidad/responsive; cotejar definición y evidencia del plan de pruebas vigente antes de declarar conformidad formal. No se atribuyen aquí pruebas de aceptación externas. Las capturas previas son representativas de las etapas, no sustituyen evidencia final de los cambios posteriores.

## 7. Siguientes actividades

MF-04.9: sitio institucional (Inicio, Cómo funciona, Sobre GeoVoluntario, Descargar app, FAQ, Contacto), reutilizar portal, asegurar destinos y descarga de APK final real (no dev client), QR solo con URL pública estable. MF-04.10: regresión y validación integral multicliente, responsive, accesibilidad, sesiones, enlaces directos, rendimiento y evidencias. No se declara ninguna de estas etapas finalizada.

**Conclusión:** MF-04.8.A–F y G.1–G.7.5 aprobados internamente, con activación habitual validada. Documentación definitiva preparada para G.8; cierre administrativo condicionado a revisión y registro Git. No consta checklist manual separado de EF2 ni validación externa. MF-04.9 y MF-04.10 pendientes.
