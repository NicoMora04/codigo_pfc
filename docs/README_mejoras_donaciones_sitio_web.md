# GeoVoluntario — mejoras de donaciones y sitio web institucional

Base: commit 476bda2 de feature/mejoras-ui-ux, después del ZIP de reparación de
perfiles simulados. Este paquete es incremental: no reemplaza ese arreglo,
no modifica los scripts de seed y no incluye archivos de configuración local,
dependencias, credenciales, datos de producción ni APK.

## Cambios

- El paso Tu aporte permite adjuntar, reemplazar o quitar la imagen opcional
  antes de coordinar la donación. La validación de imagen y la fila de resumen
  pertenecen al mismo paso; se mantienen formatos y límite de 5 MB.
- La segunda etapa se llama Coordinación. La fecha sigue indicando a partir
  de cuándo se puede coordinar la entrega; no se convierte en un acuerdo
  confirmado por ambas partes. El contrato y los estados de donación no cambian.
- En el detalle de aportes, el visor compartido por ambos roles abre la foto
  a pantalla completa, conserva su aspecto y se cierra con X o Atrás de Android.
- En Mi organización > Perfil público web figura Sitio web propio (opcional).
  Guardar una URL HTTP(S) activa el acceso al sitio externo para voluntarios;
  borrar el campo y guardar restaura el enlace al portal de GeoVoluntario si
  existe un perfil publicado. La organización puede guardar el sitio antes de
  publicar su perfil. Las fichas accesibles se limitan a organizaciones activas
  y verificadas y el enlace externo no se expone si su perfil está moderado
  como OCULTO.
- Este campo es independiente de sitio_web_url del documento versionado. No
  copia ni publica borradores, no altera la sincronización web y no cambia
  el enlace de administración o de compartir el perfil de GeoVoluntario.

## Instalación local

1. Extraer el ZIP en la raíz del repositorio, donde están backend, mobile y
   web. Mantener previamente integrados los cinco archivos de la reparación.
2. Revisar git status --short y no incorporar ZIP, .env u otros archivos locales.
3. Aplicar backend/migrations/035_agregar_sitio_web_externo_organizacion.sql
   a la base local del backend (después de 033 y 034). Por ejemplo, desde
   la raíz en PowerShell, si la configuración LOCAL efectivamente es PostgreSQL
   en localhost:5432, usuario postgres y base voluntariado_db:

   ```powershell
   psql -h localhost -p 5432 -U postgres -d voluntariado_db -v ON_ERROR_STOP=1 -f "backend/migrations/035_agregar_sitio_web_externo_organizacion.sql"
   ```

   Ajustar host, puerto, usuario y nombre según backend/.env sin compartir
   la contraseña. También puede ejecutarse el contenido SQL en Query Tool de
   pgAdmin conectado a la base local correcta. La migración agrega una columna
   nullable, conserva cuentas existentes y admite reejecución.

4. Reiniciar el backend local y arrancar la app en el entorno de desarrollo
   habitual. No se agregaron dependencias.

## Pruebas

Desde la raíz:

```powershell
cd backend
npm test -- --runTestsByPath tests/organizacionIdentidad.test.js tests/organizacionIdentidadRoutes.test.js tests/organizacionInstitucionalRepository.test.js tests/organizacionInstitucionalRoutes.test.js tests/perfilPublicoRepository.test.js tests/perfilPublicoRoutes.test.js tests/organizacionDonacionRoutes.test.js
node --test scripts/perfiles_simulados_modulares_regresion.cjs
cd ../mobile
npm test
cd ..
```

Resultados de la verificación en el paquete: 162 pruebas de backend, 507
pruebas móviles y 11 pruebas de la reparación anterior aprobadas. Las pruebas
de backend seleccionadas usan mocks; no se aplicó SQL a PostgreSQL real ni
se ejecutó el visor en un dispositivo Android. Se requiere la prueba funcional.

## Prueba funcional antes del VPS

1. Crear una donación con foto y otra sin foto; comprobar que el selector está
   en Tu aporte, que conserva el archivo al navegar entre pasos y que el
   resumen permite editarlo desde Tu aporte. Probar una imagen que supera 5 MB.
2. Verificar que Coordinación contiene fecha y ubicación y que permite las
   mismas opciones de fecha y localización.
3. Consultar la donación desde Mis donaciones con rol voluntario y organización;
   tocar la miniatura, verificar que la imagen se ve completa y cerrar tanto
   con X como con Atrás de Android; debe volver al detalle sin perderlo.
4. Con una organización verificada, guardar una URL externa propia válida.
   Salir y volver al perfil para verificar persistencia. Con un voluntario,
   visitar tanto la ficha institucional como el detalle de organización de
   donaciones: el botón debe abrir ese sitio en el navegador.
5. Vaciar el campo y guardar. Verificar que vuelve a abrir el perfil publicado
   de GeoVoluntario, si existe. Si no hay ninguno de los dos destinos, no se
   muestra el botón. Verificar que no admite un esquema como javascript:.

## Despliegue (todavía no ejecutado)

Una vez validadas las pruebas locales, respaldar PostgreSQL, comprobar que el
VPS está en la rama esperada, integrar los commits, aplicar primero la migración
035 a la base de producción correcta y luego reiniciar el backend actualizado.
Ejecutar la reparación de perfiles simulados previamente preparada en modo
dry-run y sólo después del resultado correcto confirmar con --apply y --verify,
siguiendo su README. No volver a ejecutar el seed para reparar los perfiles.
Generar un nuevo APK con el flujo EAS direct-apk ya utilizado; verificar la
configuración HTTPS de producción y actualizar el APK publicado. No se
requiere reconstruir el frontend web por estos cuatro cambios en sí mismos,
salvo para incorporar otros commits o actualizar la distribución del APK.
