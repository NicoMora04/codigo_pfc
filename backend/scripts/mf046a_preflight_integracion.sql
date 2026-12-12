-- Solo lectura. Ejecutar en la base principal ANTES de habilitar integración.
SELECT current_database() AS base,
 (SELECT count(*) FROM organizacion o CROSS JOIN LATERAL (VALUES(o.foto_perfil_url),(o.portada_url)) x(url)
  WHERE x.url ~* '^/uploads/perfiles/' AND x.url !~* '^/uploads/perfiles/institucional-[0-9a-f-]{36}\.(jpg|jpeg|png)$') AS referencias_institucionales_a_revisar,
 (SELECT count(*) FROM perfil_publico_version v
 JOIN perfil_publico_organizacion p ON p.id_perfil_publico=v.id_perfil_publico AND p.revision_publicada=v.revision
 CROSS JOIN LATERAL jsonb_array_elements(v.documento->'bloques') b
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(b->'contenido'->'items')='array' THEN b->'contenido'->'items' ELSE '[]'::jsonb END) i
 WHERE b->>'tipo'='ACTUALIDAD' AND coalesce(i->>'imagen','')<>'' AND NOT EXISTS(
  SELECT 1 FROM perfil_publico_recurso f JOIN recurso_perfil_publico r USING(id_perfil_publico,id_recurso)
  WHERE f.id_perfil_publico=v.id_perfil_publico AND f.revision_version=v.revision
    AND (r.url_legacy=i->>'imagen' OR '/api/public/perfiles/recursos/'||r.id_recurso::text=i->>'imagen')
 )) AS imagenes_noticias_a_revisar;
