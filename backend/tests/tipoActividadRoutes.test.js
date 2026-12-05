process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const jwt = require('jsonwebtoken');


// ======================================================
// MOCK DE POSTGRESQL
// ======================================================

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  connect: jest.fn(),
}));

const pool = require('../src/config/db');

const app = require('../src/index');


// ======================================================
// CATÁLOGO DEFINITIVO
// MEJORAS UI/UX - ACTIVIDAD 4.9
// ======================================================

const CATALOGO = [

  {
    id_tipo_actividad: 6,
    nombre: 'Alimentos y donaciones',
  },

  {
    id_tipo_actividad: 5,
    nombre: 'Animales',
  },

  {
    id_tipo_actividad: 1,
    nombre: 'Asistencia social',
  },

  {
    id_tipo_actividad: 2,
    nombre: 'Educación',
  },

  {
    id_tipo_actividad: 7,
    nombre: 'Eventos solidarios',
  },

  {
    id_tipo_actividad: 4,
    nombre: 'Medio ambiente',
  },

  {
    id_tipo_actividad: 3,
    nombre: 'Salud',
  },

];


// ======================================================
// AUTENTICACIÓN ADMINISTRATIVA
// ======================================================

const tokenAdmin = jwt.sign(

  {
    id: '11111111-1111-4111-8111-111111111111',
    rol: 'ADMIN',
  },

  process.env.JWT_SECRET,

  {
    expiresIn: '1h',
  }

);


// ======================================================
// CONFIGURACIÓN GENERAL
// ======================================================

beforeEach(() => {

  jest.resetAllMocks();

  pool.query.mockResolvedValue({
    rows: CATALOGO,
  });

});


// ======================================================
// PRUEBAS DEL CATÁLOGO
// ======================================================

describe('Actividad 4.9 - Catálogo de tipos de actividad', () => {

  // ====================================================
  // TIPO-AUTO-01
  // ====================================================

  test('permite consultar el catálogo sin autenticación', async () => {

    const response = await request(app)

      .get('/api/tipos-actividad');

    expect(response.status).toBe(200);

    expect(response.body).toEqual({

      tiposActividad: CATALOGO,

    });

  });


  // ====================================================
  // TIPO-AUTO-02
  // ====================================================

  test('conserva los identificadores originales de las categorías', async () => {

    const response = await request(app)

      .get('/api/tipos-actividad');

    expect(response.status).toBe(200);

    const identificadores =

      response.body.tiposActividad

        .map(tipo => tipo.id_tipo_actividad)

        .sort((a, b) => a - b);

    expect(identificadores).toEqual([

      1, 2, 3, 4, 5, 6, 7,

    ]);

  });


  // ====================================================
  // TIPO-AUTO-03
  // ====================================================

  test('consulta el catálogo en orden alfabético', async () => {

    const response = await request(app)

      .get('/api/tipos-actividad');

    expect(response.status).toBe(200);

    expect(pool.query)

      .toHaveBeenCalledTimes(1);

    const [sql] = pool.query.mock.calls[0];

    expect(sql).toMatch(

      /ORDER BY\s+nombre\s+ASC/i

    );

  });


  // ====================================================
  // TIPO-AUTO-04
  // ====================================================

  test('maneja correctamente un catálogo vacío', async () => {

    pool.query.mockResolvedValue({

      rows: [],

    });

    const response = await request(app)

      .get('/api/tipos-actividad');

    expect(response.status).toBe(200);

    expect(response.body).toEqual({

      tiposActividad: [],

    });

  });


  // ====================================================
  // TIPO-AUTO-05
  // ====================================================

  test('devuelve un error si falla la consulta del catálogo', async () => {

    pool.query.mockRejectedValue(

      new Error('Error simulado de PostgreSQL')

    );

    const response = await request(app)

      .get('/api/tipos-actividad');

    expect(response.status).toBe(500);

    expect(response.body.error).toBeDefined();

  });


  // ====================================================
  // TIPO-AUTO-06
  // ====================================================

  test('la creación administrativa de categorías ya no está disponible', async () => {

    const response = await request(app)

      .post('/api/tipos-actividad')

      .set(

        'Authorization',

        `Bearer ${tokenAdmin}`

      )

      .send({

        nombre: 'Nueva categoría',

      });

    expect(response.status).toBe(404);

    expect(pool.query)

      .not.toHaveBeenCalled();

  });


  // ====================================================
  // TIPO-AUTO-07
  // ====================================================

  test('la edición administrativa de categorías ya no está disponible', async () => {

    const response = await request(app)

      .put('/api/tipos-actividad/1')

      .set(

        'Authorization',

        `Bearer ${tokenAdmin}`

      )

      .send({

        nombre: 'Categoría modificada',

      });

    expect(response.status).toBe(404);

    expect(pool.query)

      .not.toHaveBeenCalled();

  });

});