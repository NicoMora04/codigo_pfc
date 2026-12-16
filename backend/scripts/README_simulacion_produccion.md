# Simulación controlada de producción

Los scripts de esta carpeta cargan y retiran datos ficticios identificados para las pruebas de GeoVoluntario.

## Alcance de la carga

- 5 organizaciones verificadas y con perfil público publicado.
- 10 voluntarios con intereses y ubicaciones aproximadas.
- 12 oportunidades: 10 vigentes y 2 históricas finalizadas.
- 24 inscripciones en estados variados.
- 10 donaciones en estados variados.
- Calificaciones bidireccionales para participaciones completadas.
- 2 administradores indicados al ejecutar el script.

Los correos y las contraseñas administrativas no se almacenan en Git. Las cuentas simuladas usan el dominio reservado `simulacion.geovoluntario.com` para facilitar su identificación y limpieza.

## Requisitos previos

1. Ejecutar desde `backend` con el `.env` de producción configurado.
2. Crear una copia de seguridad de PostgreSQL.
3. Mantener el servicio web funcionando; la carga se realiza en una única transacción.

## Validación sin persistir cambios

```bash
read -rsp 'Contraseña de cuentas simuladas: ' SIM_PASSWORD; echo
read -rsp 'Contraseña de administradores: ' ADMIN_PASSWORD; echo
read -rp 'Correos ADMIN separados por coma: ' ADMIN_EMAILS
SIM_PASSWORD="$SIM_PASSWORD" ADMIN_PASSWORD="$ADMIN_PASSWORD" ADMIN_EMAILS="$ADMIN_EMAILS" SEED_DRY_RUN=true node scripts/seed_produccion_simulada.cjs
unset SIM_PASSWORD ADMIN_PASSWORD ADMIN_EMAILS
```

El modo de validación ejecuta toda la carga y luego realiza `ROLLBACK`.

## Carga definitiva

Repetir el bloque anterior sin `SEED_DRY_RUN=true`:

```bash
read -rsp 'Contraseña de cuentas simuladas: ' SIM_PASSWORD; echo
read -rsp 'Contraseña de administradores: ' ADMIN_PASSWORD; echo
read -rp 'Correos ADMIN separados por coma: ' ADMIN_EMAILS
SIM_PASSWORD="$SIM_PASSWORD" ADMIN_PASSWORD="$ADMIN_PASSWORD" ADMIN_EMAILS="$ADMIN_EMAILS" node scripts/seed_produccion_simulada.cjs
unset SIM_PASSWORD ADMIN_PASSWORD ADMIN_EMAILS
```

## Limpieza

La limpieza predeterminada retira las 15 cuentas simuladas y sus datos relacionados, pero conserva los administradores:

```bash
node scripts/limpiar_produccion_simulada.cjs
```

Para retirar también los dos administradores se deben indicar explícitamente sus correos:

```bash
read -rp 'Correos ADMIN separados por coma: ' ADMIN_EMAILS
ADMIN_EMAILS="$ADMIN_EMAILS" ELIMINAR_ADMINS=true node scripts/limpiar_produccion_simulada.cjs
unset ADMIN_EMAILS
```

Los scripts usan bloqueo transaccional para evitar dos cargas o limpiezas simultáneas. La carga se rechaza si ya existe alguna cuenta del dominio de simulación.
