-- MF-04.6.A.2/A.3: almacenamiento inicial, sin activar nuevos servicios.
-- Ejecutar con backend detenido. Una sola vez por base de datos.
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL search_path = public, pg_catalog;
LOCK TABLE public.plantilla_perfil, public.perfil_publico_organizacion,
    public.imagen_perfil_organizacion, public.seccion_perfil_organizacion
    IN SHARE ROW EXCLUSIVE MODE;

CREATE TABLE public.perfil_publico_borrador (
    id_perfil_publico uuid PRIMARY KEY REFERENCES public.perfil_publico_organizacion ON DELETE CASCADE,
    revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0),
    documento jsonb NOT NULL CHECK (jsonb_typeof(documento) = 'object'),
    actualizado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.perfil_publico_version (
    id_perfil_publico uuid NOT NULL REFERENCES public.perfil_publico_organizacion ON DELETE CASCADE,
    revision bigint NOT NULL CHECK (revision > 0),
    revision_borrador bigint NOT NULL CHECK (revision_borrador > 0),
    documento jsonb NOT NULL CHECK (jsonb_typeof(documento) = 'object'),
    publicado_en timestamptz NOT NULL,
    origen varchar(30) NOT NULL CHECK (origen IN ('LEGADO_RECONSTRUIDO','PUBLICACION')),
    PRIMARY KEY (id_perfil_publico, revision)
);

ALTER TABLE public.perfil_publico_organizacion ADD COLUMN revision_publicada bigint;
ALTER TABLE public.perfil_publico_organizacion ADD CONSTRAINT fk_perfil_version_publicada
    FOREIGN KEY (id_perfil_publico, revision_publicada)
    REFERENCES public.perfil_publico_version (id_perfil_publico, revision)
    DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE public.recurso_perfil_publico (
    id_recurso uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_perfil_publico uuid NOT NULL REFERENCES public.perfil_publico_organizacion ON DELETE CASCADE,
    url_legacy text,
    clave_almacenamiento text,
    mime_type varchar(80) CHECK (mime_type IS NULL OR mime_type IN ('image/jpeg','image/png')),
    tamano_bytes bigint CHECK (tamano_bytes BETWEEN 0 AND 5242880),
    creado_en timestamptz NOT NULL DEFAULT now(),
    UNIQUE (id_perfil_publico, id_recurso),
    CHECK ((url_legacy IS NOT NULL AND clave_almacenamiento IS NULL)
        OR (url_legacy IS NULL AND clave_almacenamiento IS NOT NULL AND btrim(clave_almacenamiento) <> ''))
);
CREATE UNIQUE INDEX uq_recurso_perfil_clave ON public.recurso_perfil_publico(clave_almacenamiento)
    WHERE clave_almacenamiento IS NOT NULL;

-- revision_version NULL = borrador; valor positivo = versión concreta.
-- FK compuesta impide referencias a archivos de otra organización.
CREATE TABLE public.perfil_publico_recurso (
    id_referencia uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_perfil_publico uuid NOT NULL REFERENCES public.perfil_publico_organizacion ON DELETE CASCADE,
    id_recurso uuid NOT NULL,
    revision_version bigint CHECK (revision_version > 0),
    FOREIGN KEY (id_perfil_publico, id_recurso)
        REFERENCES public.recurso_perfil_publico(id_perfil_publico, id_recurso) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (id_perfil_publico, revision_version)
        REFERENCES public.perfil_publico_version(id_perfil_publico, revision) ON DELETE CASCADE
);
CREATE UNIQUE INDEX uq_perfil_recurso_borrador ON public.perfil_publico_recurso(id_perfil_publico,id_recurso)
    WHERE revision_version IS NULL;
CREATE UNIQUE INDEX uq_perfil_recurso_version ON public.perfil_publico_recurso(id_perfil_publico,revision_version,id_recurso)
    WHERE revision_version IS NOT NULL;
CREATE INDEX idx_perfil_recurso_archivo ON public.perfil_publico_recurso(id_perfil_publico,id_recurso);

-- Conversor de línea base. No lee usuario, CUIT, teléfono institucional,
-- ubicación privada ni otros campos ajenos al perfil web.
-- El catálogo y los renderizadores legados no cambian en esta entrega.
CREATE FUNCTION public.documento_perfil_legacy(p_id uuid, solo_visibles boolean)
RETURNS jsonb LANGUAGE sql STABLE SET search_path = public, pg_catalog AS $$
    SELECT jsonb_build_object(
        'version_esquema', 1,
        'formato', 'LEGADO',
        'plantilla', jsonb_build_object('id_plantilla', t.id_plantilla, 'codigo', t.codigo, 'version', t.version),
        'identidad', jsonb_build_object('nombre_visible', p.nombre_visible, 'descripcion_publica', p.descripcion_publica),
        'contacto', jsonb_build_object('email_contacto_publico', p.email_contacto_publico,
            'telefono_contacto_publico', p.telefono_contacto_publico, 'redes_sociales', p.redes_sociales,
            'sitio_web_url', p.sitio_web_url, 'horario_atencion', p.horario_atencion),
        'tema', '{}'::jsonb,
        'bloques', COALESCE((SELECT jsonb_agg(jsonb_build_object(
            'id', s.id_seccion, 'tipo', s.tipo_seccion, 'titulo', s.titulo,
            'contenido', s.contenido, 'orden', s.orden, 'visible', s.visible, 'estilo', '{}'::jsonb
        ) ORDER BY s.orden, s.id_seccion) FROM public.seccion_perfil_organizacion s
            WHERE s.id_perfil_publico = p.id_perfil_publico AND (NOT solo_visibles OR s.visible)), '[]'::jsonb),
        'imagenes', COALESCE((SELECT jsonb_agg(jsonb_build_object(
            'id_recurso', i.id_imagen, 'tipo', i.tipo, 'texto_alternativo', i.texto_alternativo,
            'orden', i.orden, 'visible', i.visible
        ) ORDER BY i.orden, i.id_imagen) FROM public.imagen_perfil_organizacion i
            WHERE i.id_perfil_publico = p.id_perfil_publico AND (NOT solo_visibles OR i.visible)), '[]'::jsonb)
    ) FROM public.perfil_publico_organizacion p
    JOIN public.plantilla_perfil t ON t.id_plantilla = p.id_plantilla
    WHERE p.id_perfil_publico = p_id;
$$;

DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM public.perfil_publico_organizacion
        WHERE (estado_publicacion = 'PUBLICADO' OR (estado_publicacion = 'OCULTO' AND estado_publicacion_anterior = 'PUBLICADO'))
        AND (slug IS NULL OR publicado_en IS NULL)) THEN
        RAISE EXCEPTION 'Perfil publicado u oculto previamente publicado sin slug/fecha; revisar antes de migrar';
    END IF;
END $$;

INSERT INTO public.recurso_perfil_publico(id_recurso,id_perfil_publico,url_legacy,mime_type,tamano_bytes,creado_en)
SELECT id_imagen,id_perfil_publico,url,mime_type,tamano_bytes,creada_en
FROM public.imagen_perfil_organizacion;

INSERT INTO public.perfil_publico_borrador(id_perfil_publico,revision,documento,actualizado_en)
SELECT id_perfil_publico,1,public.documento_perfil_legacy(id_perfil_publico,false),actualizado_en
FROM public.perfil_publico_organizacion;

-- Una versión reconstruida representa el contenido legado actual, NO una
-- recuperación histórica exacta. Retirados/ocultos no se vuelven públicos.
INSERT INTO public.perfil_publico_version(id_perfil_publico,revision,revision_borrador,documento,publicado_en,origen)
SELECT id_perfil_publico,1,1,public.documento_perfil_legacy(id_perfil_publico,true),publicado_en,'LEGADO_RECONSTRUIDO'
FROM public.perfil_publico_organizacion
WHERE estado_publicacion IN ('PUBLICADO','NO_PUBLICADO','OCULTO') AND publicado_en IS NOT NULL AND slug IS NOT NULL;

UPDATE public.perfil_publico_organizacion p SET revision_publicada = v.revision
FROM public.perfil_publico_version v WHERE v.id_perfil_publico = p.id_perfil_publico;

INSERT INTO public.perfil_publico_recurso(id_perfil_publico,id_recurso,revision_version)
SELECT id_perfil_publico,id_imagen,NULL FROM public.imagen_perfil_organizacion;
INSERT INTO public.perfil_publico_recurso(id_perfil_publico,id_recurso,revision_version)
SELECT i.id_perfil_publico,i.id_imagen,v.revision
FROM public.imagen_perfil_organizacion i JOIN public.perfil_publico_version v USING(id_perfil_publico)
WHERE i.visible;

-- Comprobaciones dentro de la transacción; cualquier fallo aborta todo.
DO $$ BEGIN
    IF (SELECT count(*) FROM public.perfil_publico_borrador) <> (SELECT count(*) FROM public.perfil_publico_organizacion)
       OR (SELECT count(*) FROM public.recurso_perfil_publico) <> (SELECT count(*) FROM public.imagen_perfil_organizacion)
       OR (SELECT count(*) FROM public.perfil_publico_recurso WHERE revision_version IS NULL) <> (SELECT count(*) FROM public.imagen_perfil_organizacion)
       OR EXISTS (SELECT 1 FROM public.perfil_publico_organizacion WHERE estado_publicacion = 'PUBLICADO' AND revision_publicada IS NULL)
       OR EXISTS (SELECT 1 FROM public.perfil_publico_borrador b WHERE b.documento IS DISTINCT FROM public.documento_perfil_legacy(b.id_perfil_publico,false))
       OR EXISTS (SELECT 1 FROM public.perfil_publico_version v WHERE v.documento IS DISTINCT FROM public.documento_perfil_legacy(v.id_perfil_publico,true))
    THEN RAISE EXCEPTION 'Migración 033: integridad inicial incorrecta'; END IF;
END $$;
COMMENT ON COLUMN public.perfil_publico_organizacion.revision_publicada IS 'Última versión consolidada; no concede visibilidad. Fase 033: aún no utilizada por lectores públicos.';
COMMENT ON TABLE public.perfil_publico_borrador IS 'Base privada inicial. Activación y validación de contenido corresponden a servicios posteriores.';
COMMENT ON COLUMN public.recurso_perfil_publico.url_legacy IS 'Referencia preexistente; no implica archivo verificado ni acceso privado. Migración física pendiente.';
COMMIT;
