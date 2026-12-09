-- F3.D - Entrega 04: permitir múltiples cambios reales de coordinación.
-- Los otros tipos conservan la unicidad histórica por destinatario y donación.
BEGIN;

ALTER TABLE notificacion
  DROP CONSTRAINT uq_notificacion_usuario_tipo_donacion;

CREATE UNIQUE INDEX uq_notificacion_usuario_tipo_donacion
  ON notificacion (id_usuario, tipo, id_donacion)
  WHERE tipo <> 'DONACION_COORDINACION_ACTUALIZADA';

COMMIT;
