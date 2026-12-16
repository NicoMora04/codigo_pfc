const {
  SIM_DOMAIN, ORGANIZACIONES, VOLUNTARIOS, OPORTUNIDADES,
  INSCRIPCIONES, DONACIONES, validarConfiguracion
} = require('../scripts/seed_produccion_simulada.cjs');

describe('datos de producción simulada', () => {
  test('define las cantidades y relaciones solicitadas', () => {
    expect(ORGANIZACIONES).toHaveLength(5);
    expect(VOLUNTARIOS).toHaveLength(10);
    expect(OPORTUNIDADES.length).toBeGreaterThanOrEqual(10);
    expect(INSCRIPCIONES.length).toBeGreaterThanOrEqual(20);
    expect(DONACIONES).toHaveLength(10);
    const organizaciones = new Set(ORGANIZACIONES.map(x => x.clave));
    const voluntarios = new Set(VOLUNTARIOS.map(x => x.clave));
    const oportunidades = new Set(OPORTUNIDADES.map(x => x.clave));
    for (const x of OPORTUNIDADES) expect(organizaciones.has(x.organizacion)).toBe(true);
    for (const x of INSCRIPCIONES) {
      expect(oportunidades.has(x.oportunidad)).toBe(true);
      expect(voluntarios.has(x.voluntario)).toBe(true);
    }
    for (const x of DONACIONES) {
      expect(organizaciones.has(x.organizacion)).toBe(true);
      expect(voluntarios.has(x.voluntario)).toBe(true);
    }
  });

  test('usa identificadores inequívocos y no incorpora credenciales administrativas', () => {
    const emails = [...ORGANIZACIONES, ...VOLUNTARIOS].map(x => x.email);
    expect(new Set(emails).size).toBe(15);
    expect(emails.every(x => x.endsWith(`@${SIM_DOMAIN}`))).toBe(true);
    expect(JSON.stringify({ ORGANIZACIONES, VOLUNTARIOS })).not.toContain('gmail.com');
  });

  test('exige secretos y dos correos administrativos por variables de entorno', () => {
    const anterior = {
      SIM_PASSWORD: process.env.SIM_PASSWORD,
      ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
      ADMIN_EMAILS: process.env.ADMIN_EMAILS
    };
    process.env.SIM_PASSWORD = '123456';
    process.env.ADMIN_PASSWORD = '654321';
    process.env.ADMIN_EMAILS = 'admin1@example.org,admin2@example.org';
    expect(validarConfiguracion()).toMatchObject({
      simPassword: '123456', adminPassword: '654321',
      adminEmails: ['admin1@example.org', 'admin2@example.org']
    });
    for (const [clave, valor] of Object.entries(anterior)) {
      if (valor === undefined) delete process.env[clave];
      else process.env[clave] = valor;
    }
  });
});
