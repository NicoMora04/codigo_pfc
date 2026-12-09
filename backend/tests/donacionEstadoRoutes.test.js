process.env.JWT_SECRET =
  'test-secret';

const request =
  require('supertest');

const jwt =
  require('jsonwebtoken');

  const {

    configurarAutenticacionPruebas,

    generarTokenPrueba,

    crearEstadoAutenticacionPrueba,

    consultarSesionPrueba,

    configurarRepositorioSesionPruebas

} = require('./helpers/sessionTestHelper');

configurarAutenticacionPruebas();


// ======================================================
// MOCK DE BASE DE DATOS
// ======================================================

jest.mock(
  '../src/config/db',
  () => ({
    query:
      jest.fn(),
  })
);

jest.mock(

    '../src/repositories/sessionRepository',

    () => ({

        consultarEstadoAutenticacion:
            jest.fn()

    })

);

const sessionRepository =
    require('../src/repositories/sessionRepository');
// ======================================================
// MOCK DE REPOSITORIO
// ======================================================

jest.mock(
  '../src/repositories/donacionRepository',
  () => ({

    listarDonacionesRecibidas:
      jest.fn(),

    obtenerDetalleDonacionRecibida:
      jest.fn(),

    obtenerPerfilDonante:
      jest.fn(),

    cambiarEstadoDonacionOrganizacion:
      jest.fn(),

  })
);


const pool =
  require(
    '../src/config/db'
  );

const donacionRepository =
  require(
    '../src/repositories/donacionRepository'
  );

const app =
  require(
    '../src/index'
  );


// ======================================================
// DATOS BASE
// ======================================================

const idUsuarioOrganizacion =
  '22222222-2222-4222-8222-222222222222';

const idDonacion =
  '66666666-6666-4666-8666-666666666666';


const tokenOrganizacion =
    generarTokenPrueba({

        id: idUsuarioOrganizacion,

        rol: 'ORGANIZACION'

    });


const tokenVoluntario =
    generarTokenPrueba({

        id: '11111111-1111-4111-8111-111111111111',

        rol: 'VOLUNTARIO'

    });


const donacionBase = {

  id_donacion:
    idDonacion,

  id_voluntario:
    '11111111-1111-4111-8111-111111111111',

  id_organizacion:
    '44444444-4444-4444-8444-444444444444',

  categoria:
    'Alimentos',

  descripcion:
    'Cinco paquetes de alimentos',

  cantidad:
    '5.00',

  unidad:
    'paquetes',

  condicion_bien:
    'Nuevo',

  estado:
    'PENDIENTE',

};


// ======================================================
// CONFIGURACIÓN GENERAL
// ======================================================

beforeEach(() => {

  jest.clearAllMocks();
configurarRepositorioSesionPruebas(

    sessionRepository

);

  pool.query
    .mockResolvedValue({
      rows: [
        {
          estado_cuenta:
            'ACTIVA',

          estado_verificacion:
            'VERIFICADA',
        },
      ],
    });


  donacionRepository
    .listarDonacionesRecibidas
    .mockResolvedValue([
      donacionBase,
    ]);


  donacionRepository
    .obtenerDetalleDonacionRecibida
    .mockResolvedValue(
      donacionBase
    );


  donacionRepository
    .cambiarEstadoDonacionOrganizacion
    .mockResolvedValue({
      ...donacionBase,

      estado:
        'ACEPTADA',
    });

});


// ======================================================
// CP-DON-006
// LISTADO Y DETALLE
// ======================================================

describe(
  'Donaciones recibidas por organización',
  () => {

    test(
      'lista las donaciones de la organización autenticada',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/donaciones/recibidas'
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            );


        expect(
          response.status
        ).toBe(200);


        expect(
          response.body.donaciones
        ).toHaveLength(1);


        expect(
          donacionRepository
            .listarDonacionesRecibidas
        ).toHaveBeenCalledWith(
          idUsuarioOrganizacion,
          null
        );

      }
    );


    test(
      'normaliza el filtro de estado',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/donaciones/recibidas?estado=pendiente'
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            );


        expect(
          response.status
        ).toBe(200);


        expect(
          donacionRepository
            .listarDonacionesRecibidas
        ).toHaveBeenCalledWith(
          idUsuarioOrganizacion,
          'PENDIENTE'
        );

      }
    );


    test(
      'obtiene el detalle de una donación recibida',
      async () => {

        const response =
          await request(app)
            .get(
              `/api/donaciones/recibidas/${idDonacion}`
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            );


        expect(
          response.status
        ).toBe(200);


        expect(
          response.body.donacion
            .id_donacion
        ).toBe(
          idDonacion
        );


        expect(
          donacionRepository
            .obtenerDetalleDonacionRecibida
        ).toHaveBeenCalledWith(
          idDonacion,
          idUsuarioOrganizacion
        );

      }
    );


    test(
      'rechaza el acceso a una donación que no pertenece a la organización',
      async () => {

        donacionRepository
          .obtenerDetalleDonacionRecibida
          .mockResolvedValueOnce(
            null
          );


        const response =
          await request(app)
            .get(
              `/api/donaciones/recibidas/${idDonacion}`
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            );


        expect(
          response.status
        ).toBe(404);


        expect(
          response.body.error
        ).toBe(
          'Donación no encontrada'
        );

      }
    );

  }
);


// ======================================================
// CP-DON-007
// ACEPTAR Y RECHAZAR
// ======================================================

describe(
  'Aceptar y rechazar donaciones',
  () => {

    test(
      'acepta una donación pendiente',
      async () => {

        const response =
          await request(app)
            .patch(
              `/api/donaciones/recibidas/${idDonacion}/aceptar`
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            )
            .send({ detalle_coordinacion: 'Entrega el viernes', telefono_contacto: '+5493425123456' });


        expect(
          response.status
        ).toBe(200);


        expect(
          donacionRepository
            .cambiarEstadoDonacionOrganizacion
        ).toHaveBeenCalledWith(
          expect.objectContaining({

            idDonacion,

            idUsuarioOrganizacion,

            estadoActualEsperado:
              'PENDIENTE',

            nuevoEstado:
              'ACEPTADA',

          })
        );

      }
    );


    test(
      'rechaza una donación pendiente',
      async () => {

        donacionRepository
          .cambiarEstadoDonacionOrganizacion
          .mockResolvedValueOnce({
            ...donacionBase,

            estado:
              'RECHAZADA',
          });


        const response =
          await request(app)
            .patch(
              `/api/donaciones/recibidas/${idDonacion}/rechazar`
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            )
            .send({
              observacion:
                'No podemos recibirla actualmente',
            });


        expect(
          response.status
        ).toBe(200);


        expect(
          donacionRepository
            .cambiarEstadoDonacionOrganizacion
        ).toHaveBeenCalledWith(
          expect.objectContaining({

            estadoActualEsperado:
              'PENDIENTE',

            nuevoEstado:
              'RECHAZADA',

            observacion:
              'No podemos recibirla actualmente',

          })
        );

      }
    );

  }
);


// ======================================================
// CP-DON-008
// COORDINAR Y RECIBIR
// ======================================================

describe(
  'Coordinación y recepción',
  () => {

    test(
  'coordina una donación aceptada con datos de coordinación',
  async () => {

    donacionRepository
      .cambiarEstadoDonacionOrganizacion
      .mockResolvedValueOnce({
        ...donacionBase,

        estado:
          'ACEPTADA',

        detalle_coordinacion:
          'Viernes de 16:00 a 18:00 en la sede',

     telefono_contacto:
  '+5493425123456',
      });


    const response =
      await request(app)
        .patch(
          `/api/donaciones/recibidas/${idDonacion}/coordinar`
        )
        .set(
          'Authorization',
          `Bearer ${tokenOrganizacion}`
        )
        .send({

          detalle_coordinacion:
            'Viernes de 16:00 a 18:00 en la sede',

          telefono_contacto:
            '+54 9 342 512-3456',

        });


    expect(
      response.status
    ).toBe(200);


    expect(
      donacionRepository
        .cambiarEstadoDonacionOrganizacion
    ).toHaveBeenCalledWith(
      expect.objectContaining({

        idDonacion,

        idUsuarioOrganizacion,

        estadoActualEsperado:
          'ACEPTADA',

        nuevoEstado:
          'ACEPTADA',

        observacion:
          'Datos de coordinación actualizados por la organización',

        detalleCoordinacion:
          'Viernes de 16:00 a 18:00 en la sede',

       telefonoContacto:
  '+5493425123456',

      })
    );

    expect(
  response.body.donacion.telefono_contacto
).toBe('+5493425123456');

  }
);

test(
  'rechaza la coordinación sin detalle',
  async () => {

    const response =
      await request(app)
        .patch(
          `/api/donaciones/recibidas/${idDonacion}/coordinar`
        )
        .set(
          'Authorization',
          `Bearer ${tokenOrganizacion}`
        )
        .send({

          detalle_coordinacion:
            '',

          telefono_contacto:
            '+54 9 342 512-3456',

        });


    expect(
      response.status
    ).toBe(400);


    expect(
      donacionRepository
        .cambiarEstadoDonacionOrganizacion
    ).not.toHaveBeenCalled();

  }
);


test(
  'rechaza la coordinación sin teléfono de contacto',
  async () => {

    const response =
      await request(app)
        .patch(
          `/api/donaciones/recibidas/${idDonacion}/coordinar`
        )
        .set(
          'Authorization',
          `Bearer ${tokenOrganizacion}`
        )
        .send({

          detalle_coordinacion:
            'Viernes por la tarde',

          telefono_contacto:
            '',

        });


    expect(
      response.status
    ).toBe(400);


    expect(
      donacionRepository
        .cambiarEstadoDonacionOrganizacion
    ).not.toHaveBeenCalled();

  }
);


test(
  'rechaza un teléfono de contacto con formato inválido',
  async () => {

    const response =
      await request(app)
        .patch(
          `/api/donaciones/recibidas/${idDonacion}/coordinar`
        )
        .set(
          'Authorization',
          `Bearer ${tokenOrganizacion}`
        )
        .send({

          detalle_coordinacion:
            'Viernes por la tarde',

          telefono_contacto:
            'telefono123',

        });


    expect(
      response.status
    ).toBe(400);


    expect(
      donacionRepository
        .cambiarEstadoDonacionOrganizacion
    ).not.toHaveBeenCalled();

  }
);


    test(
      'marca como recibida una donación aceptada',
      async () => {

        donacionRepository
          .cambiarEstadoDonacionOrganizacion
          .mockResolvedValueOnce({
            ...donacionBase,

            estado:
              'RECIBIDA',
          });


        const response =
          await request(app)
            .patch(
              `/api/donaciones/recibidas/${idDonacion}/recibir`
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            );


        expect(
          response.status
        ).toBe(200);


        expect(
          donacionRepository
            .cambiarEstadoDonacionOrganizacion
        ).toHaveBeenCalledWith(
          expect.objectContaining({

            estadoActualEsperado:
              'ACEPTADA',

            nuevoEstado:
              'RECIBIDA',

          })
        );

      }
    );

  }
);


// ======================================================
// CP-DON-009
// AUTORIZACIÓN Y TRANSICIONES INVÁLIDAS
// ======================================================

describe(
  'Seguridad y transiciones inválidas',
  () => {

    test(
      'rechaza al voluntario por rol',
      async () => {

        const response =
          await request(app)
            .patch(
              `/api/donaciones/recibidas/${idDonacion}/aceptar`
            )
            .set(
              'Authorization',
              `Bearer ${tokenVoluntario}`
            );


        expect(
          response.status
        ).toBe(403);


        expect(
          donacionRepository
            .cambiarEstadoDonacionOrganizacion
        ).not.toHaveBeenCalled();

      }
    );


    test(
      'propaga el conflicto de una transición inválida',
      async () => {

        const error =
          new Error(
            'La donación debe encontrarse en estado ACEPTADA'
          );

        error.status =
          409;


        donacionRepository
          .cambiarEstadoDonacionOrganizacion
          .mockRejectedValueOnce(
            error
          );


        const response =
          await request(app)
            .patch(
              `/api/donaciones/recibidas/${idDonacion}/recibir`
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            );


        expect(
          response.status
        ).toBe(409);


        expect(
          response.body.error
        ).toBe(
          'La donación debe encontrarse en estado ACEPTADA'
        );

      }
    );


    test(
      'rechaza una donación ajena sin revelar su existencia',
      async () => {

        const error =
          new Error(
            'Donación no encontrada'
          );

        error.status =
          404;


        donacionRepository
          .cambiarEstadoDonacionOrganizacion
          .mockRejectedValueOnce(
            error
          );


        const response =
          await request(app)
            .patch(
              `/api/donaciones/recibidas/${idDonacion}/aceptar`
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            )
            .send({ detalle_coordinacion: 'Entrega el viernes', telefono_contacto: '+5493425123456' });


        expect(
          response.status
        ).toBe(404);


        expect(
          response.body.error
        ).toBe(
          'Donación no encontrada'
        );

      }
    );

  }
);

describe('Aceptar y coordinar en una sola operación', () => {
  test.each([
    {},
    { detalle_coordinacion: '', telefono_contacto: '+5493425123456' },
    { detalle_coordinacion: 'Entrega', telefono_contacto: '' },
    { detalle_coordinacion: 'Entrega', telefono_contacto: 'incorrecto' },
    { detalle_coordinacion: 'x'.repeat(501), telefono_contacto: '+5493425123456' },
    { detalle_coordinacion: {}, telefono_contacto: '+5493425123456' },
  ])('rechaza datos de aceptación inválidos: %j', async (datos) => {
    const response = await request(app)
      .patch(`/api/donaciones/recibidas/${idDonacion}/aceptar`)
      .set('Authorization', `Bearer ${tokenOrganizacion}`)
      .send(datos);
    expect(response.status).toBe(400);
    expect(donacionRepository.cambiarEstadoDonacionOrganizacion).not.toHaveBeenCalled();
  });
});


describe('Perfil autorizado del donante — F3.D', () => {
  const url = `/api/donaciones/recibidas/${idDonacion}/donante`;

  test('la organización autenticada recibe el perfil vinculado a su donación', async () => {
    const perfil = { id_voluntario: donacionBase.id_voluntario, nombre: 'Donante' };
    donacionRepository.obtenerPerfilDonante.mockResolvedValueOnce(perfil);

    const response = await request(app).get(url)
      .set('Authorization', `Bearer ${tokenOrganizacion}`);

    expect(response.status).toBe(200);
    expect(response.body.perfil).toEqual(perfil);
    expect(donacionRepository.obtenerPerfilDonante).toHaveBeenCalledWith(
      idDonacion, idUsuarioOrganizacion
    );
  });

  test('una donación ajena o inexistente no revela el perfil', async () => {
    donacionRepository.obtenerPerfilDonante.mockResolvedValueOnce(null);

    const response = await request(app).get(url)
      .set('Authorization', `Bearer ${tokenOrganizacion}`);

    expect(response.status).toBe(404);
    expect(response.body.codigo).toBe('DONANTE_NO_ENCONTRADO');
    expect(response.body.perfil).toBeUndefined();
  });

  test('la ruta existe pero exige autenticación antes de consultar datos', async () => {
    const response = await request(app).get(url);

    expect(response.status).toBe(401);
    expect(response.body.codigo).toBe('ACCESS_TOKEN_REQUERIDO');
    expect(donacionRepository.obtenerPerfilDonante).not.toHaveBeenCalled();
  });

  test('un error del repositorio no expone detalles internos', async () => {
    donacionRepository.obtenerPerfilDonante.mockRejectedValueOnce(
      new Error('Error interno simulado de PostgreSQL')
    );

    const response = await request(app).get(url)
      .set('Authorization', `Bearer ${tokenOrganizacion}`);

    expect(response.status).toBe(500);
    expect(response.body.codigo).toBe('ERROR_PERFIL_DONANTE');
    expect(response.body.error).not.toContain('PostgreSQL');
    expect(response.body.perfil).toBeUndefined();
  });

  test('el rol voluntario no puede consultar este endpoint', async () => {
    const response = await request(app).get(url)
      .set('Authorization', `Bearer ${tokenVoluntario}`);

    expect(response.status).toBe(403);
    expect(donacionRepository.obtenerPerfilDonante).not.toHaveBeenCalled();
  });

  test('un identificador inválido no llega al repositorio', async () => {
    const response = await request(app).get('/api/donaciones/recibidas/no-valido/donante')
      .set('Authorization', `Bearer ${tokenOrganizacion}`);

    expect(response.status).toBe(400);
    expect(response.body.codigo).toBe('IDENTIFICADOR_DONACION_INVALIDO');
    expect(donacionRepository.obtenerPerfilDonante).not.toHaveBeenCalled();
  });
});


describe('Motivo de rechazo obligatorio — F3.D', () => {
  test.each([undefined, '', '   ', 'x'.repeat(501)])(
    'rechaza un motivo inválido sin cambiar el estado', async (observacion) => {
      const response = await request(app)
        .patch(`/api/donaciones/recibidas/${idDonacion}/rechazar`)
        .set('Authorization', `Bearer ${tokenOrganizacion}`)
        .send({ observacion });

      expect(response.status).toBe(400);
      expect(donacionRepository.cambiarEstadoDonacionOrganizacion).not.toHaveBeenCalled();
    }
  );
});
