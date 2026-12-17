# GeoVoluntario — Términos, privacidad y aceptación versionada
Base de estos ajustes incrementales: paquete de términos y privacidad previamente aplicado sobre feature/mejoras-ui-ux, commit 5f72d5f. No volver a ejecutar la migración 036 si ya fue aplicada. No hay nuevas variables de entorno.
No contiene secretos, datos personales de responsables ni archivos .env reales.
No ejecutar directamente en producción sin completar las verificaciones finales.

## Alcance
- Documentos legales separados, generados en backend como única fuente, con versión vinculada al contenido.
- Registro móvil (voluntario y organización) y web (voluntario): tres casillas inicialmente desmarcadas, aceptación de condiciones, lectura de privacidad y declaración de mayoría de edad/representación. Los documentos se pueden consultar en el registro antes de confirmar la cuenta; los documentos móviles se leen dentro de la aplicación.
- Validación de las tres declaraciones y ambas versiones en servidor, únicamente para registros nuevos.
- Migración 036: recibos por usuario y por par de versiones, con fecha asignada por PostgreSQL y copia exacta de los documentos. Registro en la misma transacción que la cuenta; no se crean aceptaciones retroactivas.
- Web: páginas públicas /terminos-y-condiciones y /politica-de-privacidad, enlaces en el pie y registro.
- App: enlaces desde perfiles y durante registro. Cuentas existentes: acceso normal sin aviso, ni aceptación al iniciar/restaurar sesión. Ambos perfiles muestran enlaces que consultan la información bajo demanda. La web permite lectura pública desde el pie del portal. No se generan recibos retroactivos. El bloqueo obligatorio de registros lo hace el servidor al activar LEGAL_ENFORCE.
- No se cambian contraseñas, registros actuales, permisos, publicación institucional ni donaciones.

## Inventario de servicios externos (revisión de código)
| Servicio | Datos que pueden tratar en la función | Evidencia y precaución |
|---|---|---|
| DonWeb / VPS | Base de datos, archivos, logs, respaldos, metadatos de red | Alojamiento actual; confirmar región del datacenter, contrato, medidas de seguridad y conservación. |
| Geoapify | Texto de consulta de dirección, filtro de país, metadatos de solicitud | backend/src/repositories/ubicacionRepository.js. La solicitud no incluye explícitamente ID/email del usuario. Evitar enviar datos adicionales en búsquedas. |
| openrouteservice / HeiGIT | Coordenadas de origen y destino, metadatos de conexión | backend/src/services/rutaService.js. No incluye explícitamente identidad; la ubicación puede identificar indirectamente. |
| OpenStreetMap | IP, cabeceras, teselas (área mostrada) | mobile/src/components/MapaLeaflet.js; web/src/components/map. El dispositivo o navegador solicita las teselas. |
| unpkg | IP y metadatos para recursos Leaflet | MapaLeaflet.js carga CSS, JS e iconos desde CDN. Alternativa futura: empaquetar los recursos localmente. |
| Google Fonts | IP y metadatos de solicitudes HTTP | web/src/styles/design-system.css importa fonts.googleapis.com. Alternativa futura: autoalojar fuentes. |
| Sistema operativo / servicios de ubicación | Coordenadas y datos técnicos al solicitar ubicación o geocodificación inversa | expo-location: DonationFiltersSheet, useDonationForm, BuscarOportunidadesScreen. Dependiente de permisos y dispositivo. |
| Expo Push y Firebase Cloud Messaging | Token de dispositivo, título, cuerpo y datos de notificación | backend/src/services/expoPushService.js; permisos de notificación. Minimizar el contenido sensible visible en pantalla bloqueada. EAS Build es una herramienta de compilación; no implica por sí misma el envío de los datos de las cuentas. |
| Proveedor SMTP (pendiente verificar) | Email destinatario, mensaje, enlace de recuperación temporal | backend/src/services/passwordRecoveryMailer.js; no publicar SMTP_USER, SMTP_PASS ni tokens. |
| YouTube / Vimeo | IP, datos técnicos, interacción con reproductor; pueden tratar cookies/identificadores | web/src/components/perfiles/modular/videoEmbed.js; reproductores externos al activarlos. Modos youtube-nocookie y dnt no son garantía de ausencia total de tratamiento. |
| Redes, WhatsApp, sitios institucionales y Gmail | Datos técnicos al navegar; dirección/destino y datos que el usuario comparta | web/src/components/perfiles/modular/enlaces.js y redesSociales.js; mobile/src/utils/telefono.js. Sus políticas son independientes. |

Referencias para revisión:
- Ley 25.326: https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790/actualizacion
- AAIP niños y adolescentes: https://www.argentina.gob.ar/noticias/proteccion-de-datos-y-privacidad-de-ninos-ninas-y-adolescentes-en-entornos-digitales
- Geoapify: https://www.geoapify.com/privacy-policy/
- HeiGIT: https://heigit.org/privacy-policy/
- OSM Foundation: https://osmfoundation.org/wiki/Privacy_Policy ; https://operations.osmfoundation.org/policies/tiles/
- Expo: https://docs.expo.dev/push-notifications/faq/
- Firebase: https://firebase.google.com/support/privacy
- Google: https://policies.google.com/privacy
- Vimeo: https://vimeo.com/privacy

## Configuración y prueba local
1. Confirmar git status y HEAD; extraer ZIP en la raíz del repositorio. No sobrescribe .env real.
2. Aplicar primero 036 a **la base local correcta**, nunca a producción desde la PC por error.
   Ejemplo PowerShell (si PostgreSQL está en puerto 5433 y base voluntariado_db):
   psql -h localhost -p 5433 -U postgres -d voluntariado_db -v ON_ERROR_STOP=1 -f backend/migrations/036_registrar_aceptaciones_legales.sql
   Si psql no está en PATH, usar el ejecutable de PostgreSQL 17 o pgAdmin.
3. Agregar en backend/.env local:
   LEGAL_PUBLICAR=true
   LEGAL_ENFORCE=true
   LEGAL_SOLO_ADULTOS=true
   LEGAL_RESPONSABLE=Responsables de prueba
   LEGAL_DOMICILIO=Domicilio ficticio de pruebas
   LEGAL_EMAIL=prueba@example.org
   LEGAL_PROVEEDOR_SMTP=Proveedor ficticio de pruebas
   Reemplazar por datos definitivos únicamente en producción, una vez confirmados. No subir .env al repositorio.
4. Reiniciar backend; iniciar web y Expo como en pruebas previas. GET /api/auth/legal debe devolver habilitado y obligatorio con valor true.
5. Pruebas automatizadas:
   cd backend
   npm test -- --runTestsByPath tests/legalService.test.js tests/legalRoutes.test.js tests/authBloqueo.test.js
   cd ../mobile
   npm test
   cd ../web
   npm test
   npm run build
6. Validaciones manuales:
   - Voluntario app, organización app, voluntario web: abrir documentos, verificar las tres casillas desmarcadas; comprobar que no se crea la cuenta sin ellas.
   - Aceptar, registrar y consultar el recibo (sin exponer información de otros usuarios):
     SELECT version_terminos, version_privacidad, aceptado_en, mayor_de_edad_declarado FROM usuario_aceptacion_legal WHERE id_usuario = '<UUID de la propia cuenta de prueba>';
   - Iniciar sesión con cuenta anterior sin recibo, cerrar sesión y volver. No debe solicitar aceptación ni generarse un recibo nuevo.
   - Abrir ambos documentos desde footer y perfil. Verificar que no hay casillas de aceptación en el lector.
   - Cambiar un dato de prueba en LEGAL_EMAIL y reiniciar backend: cambia la versión; una cuenta nueva debe leer la nueva versión. Los usuarios registrados pueden consultarla sin bloqueo. Restaurar la configuración de prueba.
   - Probar que no se altera ninguna cuenta si las versiones faltan o son incorrectas.

## Antes de producción: responsable y obligaciones
Completar LEGAL_RESPONSABLE, LEGAL_DOMICILIO y LEGAL_EMAIL con los datos confirmados por los administradores (serán públicos; no incluir contraseñas). Confirmar proveedor SMTP leyendo solo el host desde el entorno de producción:
   cd /srv/geovoluntario/app/backend
   node -e "require('dotenv').config({quiet:true}); console.log({SMTP_HOST:process.env.SMTP_HOST})"
No mostrar ni copiar el archivo .env completo.
Confirmar política de uso permanente o piloto; verificar contratos, transferencias internacionales (art. 12), registro de bases si corresponde, plazos y procedimiento real de supresión/acceso/rectificación, quién atiende solicitudes, privacidad por diseño (ubicación, contacto y fotos), y restricciones de los proveedores. Revisar el texto definitivo con el director y asesoría adecuada. La aceptación no reemplaza esas obligaciones ni constituye certificación de cumplimiento legal.
Política acordada: cuentas solo para personas adultas, declaración de edad sin verificación documental; menores participan por medio de organizaciones y responsables. Antes de habilitar cuentas propias de menores se necesita un flujo específico de protección y autorización.

## Despliegue coordinado (no ejecutar hasta aprobación del texto)
- Respaldo verificado de PostgreSQL y APK anterior; commit/push después de validar localmente.
- En VPS aplicar 036 y actualizar backend, primero con LEGAL_PUBLICAR=false y LEGAL_ENFORCE=false; comprobar health.
- Completar las variables legales verificadas. LEGAL_PUBLICAR=true, LEGAL_ENFORCE=false permite consultar documentos sin exigir todavía aceptación. Verificar textos y enlaces mediante API.
- Recompilar web con su configuración de producción existente (preservar URL de APK, QR y flags de perfiles). Generar una nueva APK con EAS direct-apk usando ambiente production y la misma firma. Instalar y validar.
- Publicar APK en la misma ruta /srv/geovoluntario/data/downloads/GeoVoluntario.apk y comprobar la descarga por sitio.
- Activar LEGAL_ENFORCE=true, reiniciar backend y probar los tres flujos nuevos y las cuentas previas. La APK antigua no podrá registrar cuentas cuando se exija aceptación; sus usuarios existentes podrán utilizar la cuenta sin aviso. Los clientes actualizados no necesitan nueva APK para cambios de documentos servidos por la API.
- Si surge un problema que impida registrar correctamente, revisar la configuración o revertir el cambio coordinadamente; no borrar los recibos ni revertir la migración destructivamente. No desactivar la obligatoriedad sin valorar la consecuencia de permitir altas sin aceptación. La publicación de documentos se puede mantener independiente.

## Estado
Validación automatizada y compilación web realizadas en entorno aislado. Falta ejecutar la migración y pruebas con PostgreSQL local real, interacción física en Android y revisión del contenido definitivo antes de activar en producción. No se modificó el VPS ni se generó una APK de distribución en este paquete.
