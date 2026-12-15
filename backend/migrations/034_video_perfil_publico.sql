-- Videos propios solo en el inventario versionado, no en la proyección de imágenes legada.
BEGIN;
ALTER TABLE public.recurso_perfil_publico DROP CONSTRAINT recurso_perfil_publico_mime_type_check;
ALTER TABLE public.recurso_perfil_publico DROP CONSTRAINT recurso_perfil_publico_tamano_bytes_check;
ALTER TABLE public.recurso_perfil_publico ADD CONSTRAINT recurso_perfil_publico_mime_type_check
 CHECK (mime_type IS NULL OR mime_type IN ('image/jpeg','image/png','video/mp4'));
ALTER TABLE public.recurso_perfil_publico ADD CONSTRAINT recurso_perfil_publico_tamano_bytes_check
 CHECK (tamano_bytes BETWEEN 0 AND (CASE WHEN mime_type='video/mp4' THEN 26214400 ELSE 5242880 END));
COMMIT;
