const pool = require('../config/db');
const { ubicacionPublica } = require('../utils/publicOpportunityLocation');

// Listado sin coordenadas. El detalle expone solo la ubicación de actividad validada.
const base = `
  SELECT op.id_oportunidad, (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = op.id_oportunidad) AS imagen_version, op.titulo, op.descripcion, op.requisitos,
    op.estado, op.fecha_inicio, op.fecha_fin, op.cupo_total,
    (op.cupo_total IS NULL) AS cupo_ilimitado,
    CASE WHEN op.cupo_total IS NULL THEN NULL ELSE
      GREATEST(op.cupo_total - ocupacion.total, 0) END AS cupos_disponibles,
    op.id_tipo_actividad, ta.nombre AS tipo_actividad,
    o.id_organizacion, COALESCE(NULLIF(p.nombre_visible, ''), o.razon_social) AS organizacion,
    p.slug AS organizacion_slug, ub.localidad, ub.provincia
  FROM oportunidad op
  JOIN organizacion o ON o.id_organizacion = op.id_organizacion
  JOIN usuario u ON u.id_usuario = o.id_usuario
  JOIN tipo_actividad ta ON ta.id_tipo_actividad = op.id_tipo_actividad
  LEFT JOIN ubicacion ub ON ub.id_ubicacion = op.id_ubicacion
  LEFT JOIN perfil_publico_organizacion p ON p.id_organizacion = o.id_organizacion
    AND p.estado_publicacion = 'PUBLICADO'
  CROSS JOIN LATERAL (
    SELECT COUNT(*)::int AS total FROM inscripcion i
    WHERE i.id_oportunidad = op.id_oportunidad
      AND i.estado IN ('ACEPTADA', 'COMPLETADA', 'AUSENTE')
  ) ocupacion
  WHERE u.estado_cuenta = 'ACTIVA'
    AND o.estado_verificacion = 'VERIFICADA'
    AND NOT EXISTS (SELECT 1 FROM perfil_publico_organizacion perfil_moderado
      WHERE perfil_moderado.id_organizacion = o.id_organizacion
        AND perfil_moderado.estado_publicacion = 'OCULTO')
    AND op.estado = 'PUBLICADA' AND op.eliminado_en IS NULL
    AND op.fecha_fin > NOW()
`;

exports.listarDestacadas = async () => {
  const { rows } = await pool.query(`${base}
    AND (op.cupo_total IS NULL OR op.cupo_total > ocupacion.total)
    ORDER BY op.fecha_inicio ASC, op.id_oportunidad ASC LIMIT 6`, []);
  return rows;
};

exports.obtenerPorId = async (id) => {
  const detalle = base.replace('ub.localidad, ub.provincia',
    'ub.localidad, ub.provincia, ub.latitud, ub.longitud, ub.es_aproximada, op.tipo_ubicacion, op.radio_km, ub.direccion');
  const { rows } = await pool.query(`${detalle} AND op.id_oportunidad = $1`, [id]);
  if (!rows[0]) return null;
  const { latitud, longitud, es_aproximada, tipo_ubicacion, radio_km, direccion, ...publica } = rows[0];
  const ubicacion = ubicacionPublica({ latitud, longitud, es_aproximada, tipo_ubicacion, radio_km });
  const direccionPublica = ubicacion?.tipo === 'EXACTA' && typeof direccion === 'string' ? direccion.trim() : '';
  return { ...publica, ubicacion_publica: ubicacion, ...(direccionPublica ? { direccion: direccionPublica } : {}) };
};
