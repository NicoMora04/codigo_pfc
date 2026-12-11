BEGIN;
CREATE TABLE public.imagen_oportunidad (
 id_oportunidad UUID PRIMARY KEY REFERENCES public.oportunidad(id_oportunidad) ON DELETE CASCADE,
 nombre_archivo TEXT NOT NULL UNIQUE CHECK (nombre_archivo ~ '^[0-9a-f-]{36}\.(jpg|png)$'),
 mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg','image/png')),
 tamano_bytes INTEGER NOT NULL CHECK (tamano_bytes BETWEEN 1 AND 5242880),
 actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
COMMIT;
