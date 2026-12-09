-- MF-01: ejecutar antes y después de la migración (antes de crear oportunidades de prueba).
-- Consultas exclusivamente de lectura. Confirmar current_database() en pgAdmin.
SELECT current_database() AS base_de_datos;
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'oportunidad' AND column_name = 'cupo_total';
SELECT conname, pg_get_constraintdef(oid) AS definicion
FROM pg_constraint
WHERE conrelid = 'public.oportunidad'::regclass AND conname = 'chk_oportunidad_cupo';
SELECT estado, COUNT(*) AS cantidad_oportunidades,
       COUNT(*) FILTER (WHERE cupo_total IS NULL) AS cupos_ilimitados,
       COUNT(*) FILTER (WHERE cupo_total <= 0) AS cupos_invalidos,
       MIN(cupo_total) AS cupo_minimo, MAX(cupo_total) AS cupo_maximo
FROM public.oportunidad GROUP BY estado ORDER BY estado;
SELECT COUNT(*) AS total_oportunidades,
       COUNT(*) FILTER (WHERE cupo_total IS NULL) AS cupos_ilimitados,
       COUNT(*) FILTER (WHERE cupo_total <= 0) AS cupos_invalidos
FROM public.oportunidad;
-- Después de crear una oportunidad ilimitada: cupo_total=NULL, cupo_ilimitado=true,
-- cupos_disponibles=NULL; ocupados cuenta ACEPTADA/COMPLETADA/AUSENTE.
SELECT o.id_oportunidad, o.titulo, o.estado, o.cupo_total,
       (o.cupo_total IS NULL) AS cupo_ilimitado,
       COUNT(i.id_inscripcion) FILTER (WHERE i.estado IN ('ACEPTADA','COMPLETADA','AUSENTE'))::int AS cupos_ocupados,
       CASE WHEN o.cupo_total IS NULL THEN NULL ELSE GREATEST(
           o.cupo_total - COUNT(i.id_inscripcion) FILTER (WHERE i.estado IN ('ACEPTADA','COMPLETADA','AUSENTE'))::int, 0
       ) END AS cupos_disponibles
FROM public.oportunidad o LEFT JOIN public.inscripcion i ON i.id_oportunidad = o.id_oportunidad
WHERE o.cupo_total IS NULL
GROUP BY o.id_oportunidad, o.titulo, o.estado, o.cupo_total
ORDER BY o.titulo;
