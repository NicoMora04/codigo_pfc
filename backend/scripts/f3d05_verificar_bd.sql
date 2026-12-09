-- F3.D - Comprobaciones de solo lectura posteriores a 028 y 029.
-- Ejecutar en pgAdmin sobre desarrollo y, por separado, codigo_pfc_test.
-- No repetir las migraciones si ya están aplicadas.
BEGIN TRANSACTION READ ONLY;

SELECT current_database() AS base_consultada;

-- Solo los cuatro estados vigentes (si no existen filas de un estado,
-- dicho estado no aparece en este agrupamiento).
SELECT estado, COUNT(*) AS total
FROM donacion
GROUP BY estado
ORDER BY estado;

-- Debe devolver cero en ambos controles.
SELECT COUNT(*) FILTER (
         WHERE estado NOT IN ('PENDIENTE', 'ACEPTADA', 'RECIBIDA', 'RECHAZADA')
       ) AS estados_invalidos,
       COUNT(*) FILTER (
         WHERE estado = 'ACEPTADA' AND (
           detalle_coordinacion IS NULL
           OR CHAR_LENGTH(TRIM(detalle_coordinacion)) NOT BETWEEN 1 AND 500
           OR telefono_contacto IS NULL
           OR telefono_contacto !~ '^\+549[1-9][0-9]{9}$'
         )
       ) AS aceptadas_sin_coordinacion_valida
FROM donacion;

-- No deben existir duplicados de eventos únicos. Las actualizaciones
-- de coordinación son la excepción deliberada de la migración 029.
SELECT COUNT(*) AS grupos_duplicados
FROM (
  SELECT id_usuario, tipo, id_donacion
  FROM notificacion
  WHERE id_donacion IS NOT NULL
    AND tipo <> 'DONACION_COORDINACION_ACTUALIZADA'
  GROUP BY id_usuario, tipo, id_donacion
  HAVING COUNT(*) > 1
) duplicados;

-- Confirmar las restricciones de 028 y el índice parcial de 029.
SELECT conname AS restriccion, pg_get_constraintdef(oid) AS definicion
FROM pg_constraint
WHERE conrelid = 'donacion'::regclass
  AND conname IN ('ck_donacion_estado', 'ck_donacion_aceptada_coordinacion')
ORDER BY conname;

SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = current_schema()
  AND tablename = 'notificacion'
  AND indexname = 'uq_notificacion_usuario_tipo_donacion';

COMMIT;
