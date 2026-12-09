const mockClient = {
  query:
    jest.fn(),

  release:
    jest.fn(),
};


// ======================================================
// MOCK DE BASE DE DATOS
// ======================================================

jest.mock(
  '../src/config/db',
  () => ({
    query:
      jest.fn(),

    connect:
      jest.fn(
        async () =>
          mockClient
      ),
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


// ======================================================
// DATOS DE PRUEBA
// ======================================================

const idDonacion =
  '66666666-6666-4666-8666-666666666666';

const idUsuarioOrganizacion =
  '22222222-2222-4222-8222-222222222222';


// ======================================================
// CONFIGURACIÓN
// ======================================================

beforeEach(() => {

  jest.clearAllMocks();

});


// ======================================================
// CAMBIO DE ESTADO TRANSACCIONAL
// ======================================================

describe(
  'cambiarEstadoDonacionOrganizacion',
  () => {

    test(
      'confirma la transacción cuando estado e historial se actualizan correctamente',
      async () => {

        mockClient.query
          .mockResolvedValueOnce({
            rows: [],
          }) // BEGIN

          .mockResolvedValueOnce({
            rows: [
              {
                id_donacion:
                  idDonacion,

                estado:
                  'ACEPTADA',
              },
            ],
          }) // SELECT FOR UPDATE

          .mockResolvedValueOnce({
            rows: [
              {
                id_donacion:
                  idDonacion,

                estado:
                'ACEPTADA',

              detalle_coordinacion:
                'Viernes de 16:00 a 18:00 en la sede',

              telefono_contacto:
                '+5493425123456',
              },
            ],
          }) // UPDATE

          .mockResolvedValueOnce({
            rows: [],
          }) // INSERT HISTORIAL

          .mockResolvedValueOnce({
            rows: [],
          }) // INSERT NOTIFICACION

          .mockResolvedValueOnce({ rows: [] }); // COMMIT


        const resultado =
          await donacionRepository
            .cambiarEstadoDonacionOrganizacion({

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

            });


        expect(
          resultado.estado
        ).toBe(
          'ACEPTADA'
        );


        expect(
          resultado.detalle_coordinacion
        ).toBe(
          'Viernes de 16:00 a 18:00 en la sede'
        );


        expect(
          resultado.telefono_contacto
        ).toBe(
          '+5493425123456'
        );

        expect(
          mockClient.query
        ).toHaveBeenCalledWith(

          expect.stringContaining(
            'UPDATE donacion'
          ),

          [
            'ACEPTADA',
            idDonacion,
            'Viernes de 16:00 a 18:00 en la sede',
            '+5493425123456'
          ]

        );


        expect(
          mockClient.query
        ).toHaveBeenCalledWith(
          'COMMIT'
        );


        expect(
          mockClient.query
        ).not.toHaveBeenCalledWith(
          'ROLLBACK'
        );


        expect(
          mockClient.release
        ).toHaveBeenCalledTimes(1);

      }
    );


    test(
      'ejecuta ROLLBACK si falla el registro del historial',
      async () => {

        mockClient.query
          .mockResolvedValueOnce({
            rows: [],
          }) // BEGIN

          .mockResolvedValueOnce({
            rows: [
              {
                id_donacion:
                  idDonacion,

                estado:
                  'ACEPTADA',
              },
            ],
          }) // SELECT FOR UPDATE

          .mockResolvedValueOnce({
            rows: [
              {
                id_donacion:
                  idDonacion,

                estado:
                'ACEPTADA',

              detalle_coordinacion:
                'Viernes por la tarde',

              telefono_contacto:
                '+5493425123456',
              },
            ],
          }) // UPDATE

          .mockRejectedValueOnce(
            new Error(
              'Fallo controlado al registrar historial'
            )
          ) // INSERT HISTORIAL

          .mockResolvedValueOnce({
            rows: [],
          }); // ROLLBACK


        await expect(
          donacionRepository
            .cambiarEstadoDonacionOrganizacion({

              idDonacion,

              idUsuarioOrganizacion,

              estadoActualEsperado:
                'ACEPTADA',

              nuevoEstado:
                'ACEPTADA',

              observacion:
                'Datos de coordinación actualizados por la organización',

              detalleCoordinacion:
                'Viernes por la tarde',

              telefonoContacto:
                '+5493425123456',

            })
        ).rejects.toThrow(
          'Fallo controlado al registrar historial'
        );


        expect(
          mockClient.query
        ).toHaveBeenCalledWith(
          'ROLLBACK'
        );


        expect(
          mockClient.query
        ).not.toHaveBeenCalledWith(
          'COMMIT'
        );


        expect(
          mockClient.release
        ).toHaveBeenCalledTimes(1);

      }
    );

  }
);

describe('Perfil de donante — control de propiedad', () => {
  test('la consulta vincula el perfil con la donación y la organización autenticada', async () => {
    const perfil = { nombre: 'Donante' };
    pool.query.mockResolvedValueOnce({ rows: [perfil] });

    expect(await donacionRepository.obtenerPerfilDonante(
      idDonacion, idUsuarioOrganizacion
    )).toEqual(perfil);

    const [sql, params] = pool.query.mock.calls[0];
    expect(sql).toContain('WHERE d.id_donacion = $1');
    expect(sql).toContain('AND o.id_usuario = $2');
    expect(sql).toContain('ON pv.id_usuario = d.id_voluntario');
    expect(params).toEqual([idDonacion, idUsuarioOrganizacion]);
  });

  test('sin una donación propia no devuelve datos de perfil', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    expect(await donacionRepository.obtenerPerfilDonante(
      idDonacion, idUsuarioOrganizacion
    )).toBeNull();
  });
});


describe('Identidad del donante en las donaciones recibidas', () => {
  test('el listado incluye nombre y fotografía y limita la consulta a la organización', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    await donacionRepository.listarDonacionesRecibidas(idUsuarioOrganizacion);

    const [sql, params] = pool.query.mock.calls[0];
    expect(sql).toContain('AS donante_nombre');
    expect(sql).toContain('AS donante_foto_perfil_url');
    expect(sql).toContain('WHERE o.id_usuario = $1');
    expect(params[0]).toBe(idUsuarioOrganizacion);
  });

  test('el detalle incluye la misma identidad bajo control de propiedad', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    await donacionRepository.obtenerDetalleDonacionRecibida(idDonacion, idUsuarioOrganizacion);

    const [sql, params] = pool.query.mock.calls[0];
    expect(sql).toContain('AS donante_nombre');
    expect(sql).toContain('AS donante_foto_perfil_url');
    expect(sql).toContain('AND o.id_usuario = $2');
    expect(params).toEqual([idDonacion, idUsuarioOrganizacion]);
  });
});
