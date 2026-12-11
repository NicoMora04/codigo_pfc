const pool = require('../config/db');
const { ubicacionPublica } = require('../utils/publicOpportunityLocation');
const visible = `u.estado_cuenta = 'ACTIVA' AND o.estado_verificacion = 'VERIFICADA'
 AND NOT EXISTS (SELECT 1 FROM perfil_publico_organizacion m WHERE m.id_organizacion=o.id_organizacion AND m.estado_publicacion='OCULTO')`;
const orgSql = `SELECT o.id_organizacion, COALESCE(NULLIF(p.nombre_visible,''),o.razon_social) AS nombre_visible,
 p.slug, (p.id_perfil_publico IS NOT NULL) AS tiene_perfil_publico, ub.localidad, ub.provincia,
 ub.latitud, ub.longitud, ub.es_aproximada,
 COALESCE((SELECT json_agg(ta.nombre ORDER BY ta.nombre) FROM organizacion_tipo_actividad ota
 JOIN tipo_actividad ta ON ta.id_tipo_actividad=ota.id_tipo_actividad WHERE ota.id_organizacion=o.id_organizacion),'[]'::json) AS tipos_actividad
 FROM organizacion o JOIN usuario u ON u.id_usuario=o.id_usuario
 JOIN ubicacion ub ON ub.id_ubicacion=o.id_ubicacion
 LEFT JOIN perfil_publico_organizacion p ON p.id_organizacion=o.id_organizacion AND p.estado_publicacion='PUBLICADO'
 WHERE ${visible} AND ub.es_aproximada IS FALSE AND NULLIF(BTRIM(ub.direccion),'') IS NOT NULL
 ORDER BY o.id_organizacion`;
const opSql = `SELECT op.id_oportunidad, op.titulo, op.estado, op.fecha_inicio, op.fecha_fin,
 (op.cupo_total IS NULL) AS cupo_ilimitado,
 CASE WHEN op.cupo_total IS NULL THEN NULL ELSE GREATEST(op.cupo_total-ocupacion.total,0) END AS cupos_disponibles,
 ta.nombre AS tipo_actividad, COALESCE(NULLIF(p.nombre_visible,''),o.razon_social) AS organizacion,
 ub.localidad, ub.provincia, ub.latitud, ub.longitud, ub.es_aproximada, op.tipo_ubicacion, op.radio_km
 FROM oportunidad op JOIN organizacion o ON o.id_organizacion=op.id_organizacion
 JOIN usuario u ON u.id_usuario=o.id_usuario JOIN tipo_actividad ta ON ta.id_tipo_actividad=op.id_tipo_actividad
 JOIN ubicacion ub ON ub.id_ubicacion=op.id_ubicacion
 LEFT JOIN perfil_publico_organizacion p ON p.id_organizacion=o.id_organizacion AND p.estado_publicacion='PUBLICADO'
 CROSS JOIN LATERAL (SELECT COUNT(*)::int AS total FROM inscripcion i WHERE i.id_oportunidad=op.id_oportunidad
 AND i.estado IN ('ACEPTADA','COMPLETADA','AUSENTE')) ocupacion
 WHERE ${visible} AND op.estado='PUBLICADA' AND op.eliminado_en IS NULL AND op.fecha_fin>NOW()
 AND (op.cupo_total IS NULL OR op.cupo_total>ocupacion.total)
 ORDER BY op.fecha_inicio, op.id_oportunidad`;
function organization(row) {
 if (row.es_aproximada !== false) return null;
 const ubicacion_publica = ubicacionPublica({...row,tipo_ubicacion:'EXACTA',radio_km:null});
 if (!ubicacion_publica) return null;
 const {id_organizacion,nombre_visible,slug,tiene_perfil_publico,localidad,provincia,tipos_actividad}=row;
 return {id_organizacion,nombre_visible,slug,tiene_perfil_publico,localidad,provincia,tipos_actividad,ubicacion_publica};
}
function opportunity(row) {
 const ubicacion_publica=ubicacionPublica(row);
 if (!ubicacion_publica) return null;
 const {id_oportunidad,titulo,estado,fecha_inicio,fecha_fin,cupo_ilimitado,cupos_disponibles,tipo_actividad,organizacion,localidad,provincia}=row;
 return {id_oportunidad,titulo,estado,fecha_inicio,fecha_fin,cupo_ilimitado,cupos_disponibles,tipo_actividad,organizacion,localidad,provincia,ubicacion_publica};
}
exports.listar = async () => {
 const [org,op]=await Promise.all([pool.query(orgSql,[]),pool.query(opSql,[])]);
 return {organizaciones:org.rows.map(organization).filter(Boolean),oportunidades:op.rows.map(opportunity).filter(Boolean)};
};
