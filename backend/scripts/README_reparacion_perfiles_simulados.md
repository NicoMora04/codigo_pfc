# Corrección de perfiles simulados — GeoVoluntario (476bda2)

## Causa y alcance

Los datos simulados se habían creado en el formato `LEGADO`, tanto en el borrador
como en la publicación. El botón «Abrir constructor visual» convierte sólo el
borrador; por eso en accesos posteriores aparece el panel modular, pero hay cambios
pendientes de publicación. El frontend ya distingue ambos formatos correctamente.

La reparación se limita a las cinco organizaciones del seed original: Puentes
Educativos del Litoral, Red Comunitaria Santa Fe, EcoAcción del Río, Huellas
Solidarias y Salud Cerca. Se comprueban correo exacto, CUIT, slug, razón social,
rol y estado de cuenta. No se crean, eliminan ni modifican usuarios, contraseñas,
oportunidades, inscripciones, donaciones ni calificaciones.

La reparación utiliza el conversor y las validaciones del backend del commit
`476bda2`, incluyendo el nuevo soporte de video y su proyección pública.
Si el borrador ya está convertido (Red Comunitaria), reutiliza exactamente sus
bloques e identificadores, siempre que sea una conversión pura de lo publicado.
Si todo está sincronizado, no hace ninguna escritura.

Se crea una nueva versión pública modular; las versiones anteriores se conservan
intactas. La proyección relacional antigua de las secciones se vacía únicamente
para los perfiles migrados, como hace la publicación modular normal. El contenido
de esas secciones se mantiene en los documentos versionados. La nueva versión
referencia la revisión del borrador actual, por lo que no quedan cambios pendientes.

Si hay diferencias no explicadas por la conversión, imágenes o videos añadidos, cuentas
faltantes, slugs/CUIT modificados, perfiles ocultos o cambios privados, se cancela
la transacción completa. No se publica contenido privado ni se reactiva un perfil
ocultado. El script está pensado para el lote original sin imágenes; una cuenta
ya migrada, sincronizada y con imágenes válidas no se modifica.

## Archivos

- `seed_produccion_simulada.cjs`: versión actualizada del seed del commit `476bda2`.
- `perfiles_simulados_modulares.cjs`: creación, planificación y publicación modular.
- `reparar_perfiles_simulados_modulares.cjs`: corrección transaccional de las cinco cuentas existentes.
- `perfiles_simulados_modulares_regresion.cjs`: pruebas con un cliente transaccional simulado.
- Este documento de instrucciones.

## 1. Incorporar los archivos al repositorio local

Extraer el ZIP en la raíz de `codigo_pfc` conservando la ruta `backend/scripts/`.
No reemplaza el resto de la aplicación. Se comprobó que el seed del commit
`476bda2` coincide con el preparado anteriormente y se aplican únicamente los
cambios relativos a la creación de perfiles y la validación transaccional.
Si existen cambios locales posteriores, compararlos antes de sobrescribirlos.
Mantener los cambios del stash de configuración local separados de este arreglo.

Desde PowerShell, en el repositorio:

```powershell
git branch --show-current
git status --short
cd backend
node --test scripts/perfiles_simulados_modulares_regresion.cjs scripts/mf047_motor_regresion.cjs scripts/mf047_integracion_regresion.cjs
cd ..
```

Resultado local comprobado: 40 pruebas correctas (11 nuevas y 29 existentes),
sin conexión a una base de datos. También pasan las 3 pruebas Jest originales
del seed. En la verificación ampliada hay tres fallos ya presentes en el commit
sin modificar, en `web09c_album_regresion.cjs` con Node 24.24.0 al importar JSON
sin atributo de tipo; no corresponden a esta reparación.
Revisar el diff y versionar sólo los cinco
archivos de esta corrección, sin incluir `.env` ni credenciales. Subir a la rama
que corresponde al servidor siguiendo el flujo de despliegue habitual; verificar
la rama y el estado del VPS antes de traer los cambios.

## 2. Antes de la reparación en producción

Crear y verificar una copia de seguridad de PostgreSQL con el procedimiento de
backup del VPS. Confirmar que la copia corresponde a la base de GeoVoluntario y
que el backend dispone de su `.env` habitual y de las migraciones 033 y 034 ya
aplicadas (requeridas por el backend actualizado). No se necesita una migración
de esquema adicional para esta reparación.

Ingresar al VPS y verificar el repositorio (sin revelar el contenido de `.env`):

```bash
cd /srv/geovoluntario/app
git branch --show-current
git status --short
```

Cuando estén incorporados los archivos y confirmado el backup, ir al backend:

```bash
cd /srv/geovoluntario/app/backend
node --test scripts/perfiles_simulados_modulares_regresion.cjs
node scripts/reparar_perfiles_simulados_modulares.cjs
```

La última orden ejecuta la reparación real dentro de una única transacción,
verifica la correspondencia de los cinco perfiles y sus referencias, comprueba
las restricciones diferidas y ejecuta `ROLLBACK`. No persiste cambios. Imprime
la base de datos conectada (que debe coincidir con `DB_NAME`) y el resultado por
perfil. Comparte el bloqueo transaccional del seed y la limpieza originales.

Según el estado observado hasta ahora, se espera:

| Perfil | Acción esperada en la prueba |
| --- | --- |
| Puentes Educativos | CONVERTIR_Y_PUBLICAR |
| Red Comunitaria | PUBLICAR_CONVERSION_EXISTENTE |
| EcoAcción del Río | CONVERTIR_Y_PUBLICAR |
| Huellas Solidarias | CONVERTIR_Y_PUBLICAR |
| Salud Cerca | CONVERTIR_Y_PUBLICAR |

Si alguno ya se había convertido y publicado correctamente, puede aparecer
`YA_MODULAR`. Verificar que los cinco figuran con `cambios_pendientes: false`.
Si hay error, detenerse y revisar la salida; no ejecutar `--apply`.

## 3. Confirmar y comprobar

Únicamente después del backup y una prueba satisfactoria en la base correcta:

```bash
node scripts/reparar_perfiles_simulados_modulares.cjs --apply
node scripts/reparar_perfiles_simulados_modulares.cjs --verify
```

La primera orden confirma la transacción; la segunda verifica los cinco perfiles
sin persistir escrituras. En la segunda ejecución deben aparecer los cinco como
`YA_MODULAR` y sin cambios pendientes. Si se interrumpe la conexión durante la
confirmación, comprobar el estado con `--verify` antes de reintentar.

No ejecutar el seed ni el script de limpieza para esta reparación. El seed
actualizado sólo se utilizará para una futura carga desde cero, con las mismas
variables y pasos del procedimiento original. No se requiere reiniciar el backend,
recompilar el frontend ni regenerar el APK por esta corrección de datos.

## 4. Validación funcional

Iniciar sesión con Red Comunitaria y otra organización de la lista (idealmente
las cinco), desde una nueva sesión. Entrar a Mi perfil: debe abrirse directamente
el panel institucional moderno sin entrar primero al constructor visual y sin el
aviso de cambios pendientes. Abrir asimismo el perfil público sin sesión y
comprobar nombre, descripción, misión, impacto, contacto y oportunidades.

## Límite de verificación

La implementación y las pruebas se verificaron sobre el código recibido. No se
ha accedido a PostgreSQL del VPS ni se ha aplicado la reparación en producción.
La prueba con `ROLLBACK` es la validación obligatoria contra el esquema y los datos
reales antes de confirmar.
