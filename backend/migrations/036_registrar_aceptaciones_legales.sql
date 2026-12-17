BEGIN;
CREATE TABLE IF NOT EXISTS public.usuario_aceptacion_legal (
    id_usuario uuid NOT NULL REFERENCES public.usuario(id_usuario) ON DELETE CASCADE,
    version_terminos text NOT NULL,
    version_privacidad text NOT NULL,
    aceptado_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    mayor_de_edad_declarado boolean NOT NULL CHECK (mayor_de_edad_declarado),
    documentos jsonb NOT NULL,
    PRIMARY KEY (id_usuario, version_terminos, version_privacidad)
);
COMMIT;
