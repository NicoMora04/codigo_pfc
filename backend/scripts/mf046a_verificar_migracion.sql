-- Solo lectura. Ejecutar inmediatamente después de 033, antes de editar perfiles.
BEGIN READ ONLY;
SELECT current_database() AS base;
SELECT 'perfiles' AS concepto,count(*) AS cantidad FROM public.perfil_publico_organizacion
UNION ALL SELECT 'borradores',count(*) FROM public.perfil_publico_borrador
UNION ALL SELECT 'versiones',count(*) FROM public.perfil_publico_version
UNION ALL SELECT 'recursos',count(*) FROM public.recurso_perfil_publico
UNION ALL SELECT 'referencias_borrador',count(*) FROM public.perfil_publico_recurso WHERE revision_version IS NULL
UNION ALL SELECT 'referencias_version',count(*) FROM public.perfil_publico_recurso WHERE revision_version IS NOT NULL
UNION ALL SELECT 'bloques_borrador',coalesce(sum(jsonb_array_length(documento->'bloques')),0) FROM public.perfil_publico_borrador
UNION ALL SELECT 'bloques_version',coalesce(sum(jsonb_array_length(documento->'bloques')),0) FROM public.perfil_publico_version;

SELECT p.id_perfil_publico,p.estado_publicacion,p.revision_publicada,b.revision AS revision_borrador,
    b.documento IS NOT DISTINCT FROM public.documento_perfil_legacy(p.id_perfil_publico,false) AS borrador_equivalente,
    CASE WHEN v.revision IS NULL THEN NULL ELSE v.documento IS NOT DISTINCT FROM public.documento_perfil_legacy(p.id_perfil_publico,true) END AS version_equivalente,
    jsonb_array_length(b.documento->'bloques') AS bloques_borrador,
    jsonb_array_length(v.documento->'bloques') AS bloques_version
FROM public.perfil_publico_organizacion p
LEFT JOIN public.perfil_publico_borrador b USING(id_perfil_publico)
LEFT JOIN public.perfil_publico_version v ON v.id_perfil_publico=p.id_perfil_publico AND v.revision=p.revision_publicada
ORDER BY p.id_perfil_publico;

-- Resultado final: cada comprobación debe ser true (incluye conjuntos vacíos).
SELECT 'borradores completos' AS comprobacion, NOT EXISTS (SELECT 1 FROM public.perfil_publico_organizacion p LEFT JOIN public.perfil_publico_borrador b USING(id_perfil_publico) WHERE b.id_perfil_publico IS NULL OR b.documento IS DISTINCT FROM public.documento_perfil_legacy(p.id_perfil_publico,false)) AS correcta
UNION ALL SELECT 'versiones esperadas', NOT EXISTS (SELECT 1 FROM public.perfil_publico_organizacion p WHERE (p.revision_publicada IS NOT NULL) IS DISTINCT FROM (p.estado_publicacion IN ('PUBLICADO','NO_PUBLICADO','OCULTO') AND p.publicado_en IS NOT NULL AND p.slug IS NOT NULL))
UNION ALL SELECT 'versiones equivalentes', NOT EXISTS (SELECT 1 FROM public.perfil_publico_version v WHERE v.documento IS DISTINCT FROM public.documento_perfil_legacy(v.id_perfil_publico,true))
UNION ALL SELECT 'recursos completos', NOT EXISTS (SELECT 1 FROM public.imagen_perfil_organizacion i FULL JOIN public.recurso_perfil_publico r ON r.id_recurso=i.id_imagen WHERE i.id_imagen IS NULL OR r.id_recurso IS NULL OR i.id_perfil_publico IS DISTINCT FROM r.id_perfil_publico OR i.url IS DISTINCT FROM r.url_legacy)
UNION ALL SELECT 'referencias borrador exactas', NOT EXISTS ((SELECT id_perfil_publico,id_imagen FROM public.imagen_perfil_organizacion EXCEPT SELECT id_perfil_publico,id_recurso FROM public.perfil_publico_recurso WHERE revision_version IS NULL) UNION ALL (SELECT id_perfil_publico,id_recurso FROM public.perfil_publico_recurso WHERE revision_version IS NULL EXCEPT SELECT id_perfil_publico,id_imagen FROM public.imagen_perfil_organizacion))
UNION ALL SELECT 'referencias version exactas', NOT EXISTS ((SELECT i.id_perfil_publico,i.id_imagen,v.revision FROM public.imagen_perfil_organizacion i JOIN public.perfil_publico_version v USING(id_perfil_publico) WHERE i.visible EXCEPT SELECT id_perfil_publico,id_recurso,revision_version FROM public.perfil_publico_recurso WHERE revision_version IS NOT NULL) UNION ALL (SELECT id_perfil_publico,id_recurso,revision_version FROM public.perfil_publico_recurso WHERE revision_version IS NOT NULL EXCEPT SELECT i.id_perfil_publico,i.id_imagen,v.revision FROM public.imagen_perfil_organizacion i JOIN public.perfil_publico_version v USING(id_perfil_publico) WHERE i.visible))
UNION ALL SELECT 'sin bloques ocultos en version', NOT EXISTS (SELECT 1 FROM public.perfil_publico_version v CROSS JOIN LATERAL jsonb_array_elements(v.documento->'bloques') b WHERE b->>'visible' IS DISTINCT FROM 'true');
COMMIT;
