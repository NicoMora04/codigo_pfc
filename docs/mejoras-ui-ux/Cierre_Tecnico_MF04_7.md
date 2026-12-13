# Cierre técnico de MF-04.7 — Constructor visual de perfiles institucionales

**Proyecto:** Voluntariado Geolocalizado (GeoVoluntario) — PFC Ingeniería Informática.  
**Fecha de registro:** 12/12/2026 (Argentina).  
**Estado:** implementación, integración y activación local aprobadas; revisión Git y entrega documental pendientes.  
**Alcance:** MF-04.7, no cierre general del PFC ni certificación de todos los requisitos del plan formal.

## 1. Objetivo y resultado

Permitir que una organización autorizada construya, personalice, previsualice y publique su perfil institucional desde el portal web, conservando los datos existentes, la arquitectura multicliente y el control de acceso. La gestión institucional se distingue del editor GeoVoluntario Studio. La publicación pública es independiente del borrador privado.

## 2. Implementación y decisiones

| Etapa | Resultado validado | Estado |
|---|---|---|
| A | Definición del constructor y alcance controlado | Completada |
| B | Motor modular con documentos estructurados, catálogo y validación | Completada |
| C | 28 tipos de bloques, composición, presentación, participación, comunicación y contacto | Completada |
| D | Editor visual, selección de bloques, historial, tipografía, recursos y previsualización | Completada |
| E | Modos guiado y avanzado, cuatro plantillas (Comunidad, Impacto, Institucional, Libre), refinamientos y enlaces | Completada |
| F.1–F.3 | Regresión inicial, acceso desde Mi perfil, persistencia y recuperación | Completada |
| F.4 | Guardado automático, imágenes, galerías, texto alternativo y privacidad | Completada |
| F.5–F.5.5 | Publicación y republicación, coherencia visual, gestión institucional, tarjetas interactivas, portada y logo en directorio, acceso a todas las oportunidades vigentes | Completada |
| F.6–F.7 | Retirada, recuperación, conversión individual y compatibilidad legada | Completada |
| F.8 | Carga diferida y regresión integral | Completada |
| G.1.1–G.1.3 | Diagnóstico, respaldo, restauración de prueba y auditorías de documentos y recursos | Completada |
| G.1.4–G.1.6 | Habilitación explícita, conversión autorizada y arranque permanente local | Completada |
| G.2 | Registro documental preparado; revisión de cambios, commit y push pendientes | En cierre |

Se mantiene el backend único Express/PostgreSQL y el frontend React/Vite; no se introduce una base adicional de funcionamiento ni se reemplaza la aplicación Android. El editor usa bloques controlados y no HTML/CSS arbitrario. Los cambios de plantilla conservan contenido y referencias compatibles. El guardado controla revisiones y no modifica la publicación. Las imágenes públicas corresponden a la versión publicada; la retirada impide acceder al perfil versionado, sin borrar el borrador. La conversión se solicita individualmente, sin migración masiva de los perfiles.

Las oportunidades publicadas no vencidas se consideran vigentes aunque ya hayan iniciado. El mapa exige disponibilidad de cupos o cupos ilimitados; el bloque del perfil permite consultar también vigentes sin cupos, identificadas como tales. La inscripción se rige por las validaciones del backend. Se conserva el uso del componente de tarjetas con imagen propia y alternativa por categoría.

## 3. Campaña de regresión F.8

| Ejecutor o alcance | Resultado final |
|---|---:|
| Jest backend | 1418/1418; 68 suites |
| Vitest frontend | 617/617; 47 suites |
| Node, configuración web | 102/102 |
| Node, regresión específica de perfiles | 133/133 |
| Node, integración HTTP/PostgreSQL | 16/16 |
| Total contabilizado por ejecutores | 2286/2286 |
| Validación manual F.8 | 10/10 |

La cifra de 2286 consolida distintas ejecuciones y puede contener comprobaciones de aspectos coincidentes. La integración PostgreSQL cuenta 15 subpruebas y una prueba contenedora según Node. No equivale a 2286 requisitos ni al porcentaje de aceptación formal del PFC. La primera ejecución de Jest tuvo 1417 aprobadas y un fallo AW14 debido a la condición de entorno de la cookie Secure; la repetición con configuración de prueba explícita aprobó las 1418. G.1 parametrizó después AW14 para ambos valores sin cambiar la lógica de seguridad.

F.4–F.7: 18/18 validaciones manuales. F.5.5: 14/14 pruebas específicas Node, 58/58 Vitest y 6/6 validaciones manuales. Estos resultados son antecedentes y no se suman nuevamente a la campaña F.8.

## 4. Optimización de carga

Comparación de reportes de Vite previos y posteriores a F.8 (kB decimales, recursos iniciales, no tiempos de carga de usuario):

| Recurso | Antes | Después | Reducción |
|---|---:|---:|---:|
| JS inicial minificado | 945,29 | 687,72 | 27,25 % |
| JS inicial gzip | 254,08 | 196,64 | 22,61 % |
| CSS inicial | 203,13 | 111,06 | 45,33 % |

El manifiesto de producción confirma que los imports estáticos iniciales no incluyen rutas privadas ni el constructor. Se usan importaciones dinámicas, React.lazy/Suspense, estados de carga/error y estilos separados. La compilación posterior a G.1 mantuvo 687,72 kB de JS inicial y 111,06 kB de CSS, con auditoría del manifiesto aprobada. Persiste la advertencia de fragmento mayor a 500 kB; no se afirma que se hayan medido latencia de usuario, Lighthouse o Core Web Vitals.

## 5. Activación local G.1

- Base habitual: `voluntariado_db`; base de pruebas: `codigo_pfc_test`.
- Existencia de la estructura versionada 033 comprobada; no se reejecutó la migración durante la activación.
- Línea base anterior al cambio: 26 usuarios, 11 organizaciones, 60 oportunidades, 37 inscripciones, 4 perfiles, 4 borradores, 6 versiones, 10 recursos, 23 referencias y 7 imágenes de perfiles legados.
- Respaldo `MF047_G1_20261212_231930`, fuera del repositorio, contiene un dump custom PostgreSQL de 176.970 bytes, catálogo de 19.002 bytes y carpetas `uploads` y `private-media`. El usuario confirmó restauración en una base independiente y coincidencia de conteos. No se incorpora ningún respaldo ni dato privado a Git.
- Auditoría de conversión: 8/8 documentos compatibles (4 borradores, 4 publicaciones). Auditoría multimedia: 10/10 recursos correctos. Publicaciones inconsistentes: 0 antes de la activación.
- Pruebas posteriores al parche G.1: 8/8 Node de activación, 13/13 Jest de sesiones, 32/32 Vitest de constructor y carga diferida; compilación y manifiesto correctos. Son regresiones dirigidas, no una nueva ejecución completa de 2286 pruebas.
- Validación inicial: 7/7; conversión y restauración G.1.5: 8/8; arranque G.1.6: 6/6.

### Estado de perfiles después de la conversión autorizada

| Identificador abreviado | Publicación anterior | Publicación actual | Borrador actual | Formato actual (publicación / borrador) |
|---|---:|---:|---:|---|
| 8e6d4d72 | 1 | 1 | 1 | LEGADO / LEGADO |
| b5dadb2f | 1 | 1 | 1 | LEGADO / LEGADO |
| c972067c | 3 | 4 | 10 | MODULAR / MODULAR |
| d2ab88b1 | 1 | 1 | 1 | LEGADO / LEGADO |

Los tres perfiles no seleccionados conservaron sus revisiones. El perfil convertido fue el autorizado por el usuario. Los contadores de borrador y publicación son independientes: su diferencia numérica no demuestra por sí sola cambios pendientes.

### Arranque habitual verificado

Backend: `npm start` desde `backend/`. Frontend: `npm run dev` desde `web/`. HTTPS local en puerto 5173, API/backend en 3000. Indicadores locales del backend: `MF046A_INTEGRACION=true`, `MF046A_ACTIVAR_BASE_LOCAL=true`, `MF047_ACTIVAR_MODULAR_LOCAL=true`, `NODE_ENV=development`, `DB_NAME=voluntariado_db`, `WEB_COOKIE_SECURE=true`. Frontend local: `VITE_PERFILES_VERSIONADOS=true`, `VITE_API_URL=/api`. Conservar orígenes HTTPS autorizados y configuración TLS propia. Estos indicadores no habilitan la base habitual en modo production; no implican despliegue externo. No compartir secretos ni archivos .env privados.

Evidencia final: `GET https://localhost:5173/api/health` devolvió HTTP 200 y JSON con `status: OK`, mensaje `Servidor y Base de Datos funcionando correctamente`, timestamp `2026-12-13T02:48:44.931Z` (12/12/2026, 23:48:44 en Argentina). El uso de curl -k fue diagnóstico local, no una recomendación de desactivar TLS en producción. El usuario confirmó también la ejecución de los procesadores habituales.

## 6. Trazabilidad de entregas y evidencias

Entregas incrementales: C4, D1, D2-D10, ajustes visuales D, E y E1–E5, F1, F5.1–F5.5, F8 y G1. Los ZIP de F8 y G1 contienen instaladores, manifiestos SHA-256 y documentación técnica. Las evidencias de ejecución local consisten en salidas de PowerShell, consultas de PostgreSQL y capturas compartidas durante la campaña. Las capturas anteriores a los refinamientos no sustituyen capturas del diseño definitivo. Para el informe final conviene conservar una selección representativa de gestión, editor, publicación, directorio, retirada, regresión y auditoría de activación.

Relacionar esta mejora con RNF-03, RNF-10, RNF-11, RNF-13 y RNF-15 y con los criterios de navegación/usabilidad/responsive pertinentes del plan vigente. No declarar cumplimiento formal de cada caso sin cotejar su definición y evidencia. Las validaciones realizadas son internas; no acreditan validación externa del stakeholder ni una auditoría completa de accesibilidad.

## 7. Pendientes de cierre y mejoras futuras

- Revisar `git status`, rama actual, diff y lista de archivos nuevos, confirmar que no se versionan credenciales, respaldos, recursos de prueba, certificados privados ni artefactos de compilación.
- Incorporar la documentación en la ubicación acordada, comprobar los cambios preparados y solicitar autorización para commit y push. No consta aún commit o push de cierre.
- Conservar habilitación versionada para los perfiles modulares existentes; desactivar un indicador no revierte una conversión ni equivale a una restauración.
- Mejoras futuras: reducción adicional del fragmento inicial, mediciones de rendimiento reales y evaluación externa de usabilidad/accesibilidad según alcance y disponibilidad. Un despliegue externo requiere su propia configuración y validación.

**Conclusión:** MF-04.7 se encuentra funcionalmente terminado y activado en el entorno habitual local. El cierre de repositorio y la incorporación de la documentación al proyecto quedan pendientes de verificación y autorización.
