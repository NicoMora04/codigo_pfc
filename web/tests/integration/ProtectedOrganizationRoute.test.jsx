import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
} from 'vitest'

import {
  render,
  screen,
} from '@testing-library/react'

import {
  MemoryRouter,
  Routes,
  Route,
} from 'react-router-dom'


vi.mock(

  '../../src/hooks/useSesion.js',

  () => ({

    useSesion: vi.fn(),

  })

)


import {
  useSesion,
} from '../../src/hooks/useSesion.js'

import ProtectedOrganizationRoute
  from '../../src/components/ProtectedOrganizationRoute.jsx'


// ======================================================
// ESTADO DE PRUEBA
// ======================================================

const ID_SESION =
  '11111111-1111-4111-8111-111111111111'


function crearEstado(cambios = {}) {

  return {

    estado: 'AUTENTICADA',

    inicializada: true,

    autenticada: true,

    idSesion: ID_SESION,

    usuario: {

      id: 'organizacion-prueba',

      rol: 'ORGANIZACION',

    },

    ultimoError: null,

    ...cambios,

  }

}


function PortalPrueba() {

  return (

    <MemoryRouter initialEntries={['/mi-perfil']}>

      <Routes>

        <Route
          path="/acceso-organizacion"
          element={<div>Formulario de acceso</div>}
        />

        <Route element={<ProtectedOrganizationRoute />}>

          <Route
            path="/mi-perfil"
            element={<div>Perfil protegido</div>}
          />

        </Route>

      </Routes>

    </MemoryRouter>

  )

}


beforeEach(() => {

  useSesion.mockReturnValue(
    crearEstado()
  )

})


// ======================================================
// PRUEBAS DE RUTAS PROTEGIDAS
// ======================================================

describe('AUTH-W09.4 - Integracion React', () => {

  test('WR01 - espera la comprobacion inicial de sesion', () => {

    useSesion.mockReturnValue(

      crearEstado({

        inicializada: false,

        autenticada: false,

        usuario: null,

      })

    )

    render(<PortalPrueba />)

    expect(
      screen.getByRole('status')
    ).toHaveTextContent('Comprobando sesión')

    expect(

      screen.queryByText('Perfil protegido')

    ).not.toBeInTheDocument()

  })


  test('WR02 - admite una organizacion autenticada', () => {

    render(<PortalPrueba />)

    expect(

      screen.getByText('Perfil protegido')

    ).toBeInTheDocument()

  })


  test('WR03 - redirige al usuario no autenticado', async () => {

    useSesion.mockReturnValue(

      crearEstado({

        estado: 'SIN_SESION',

        autenticada: false,

        usuario: null,

      })

    )

    render(<PortalPrueba />)

    expect(

      await screen.findByText(
        'Formulario de acceso'
      )

    ).toBeInTheDocument()

  })


  test('WR04 - rechaza roles no autorizados', async () => {

    useSesion.mockReturnValue(

      crearEstado({

        usuario: {

          rol: 'VOLUNTARIO',

        },

      })

    )

    render(<PortalPrueba />)

    expect(

      await screen.findByText(
        'Formulario de acceso'
      )

    ).toBeInTheDocument()

  })


  test('WR05 - mantiene el perfil durante una renovacion', () => {

    useSesion.mockReturnValue(

      crearEstado({

        estado: 'RENOVANDO',

      })

    )

    render(<PortalPrueba />)

    expect(

      screen.getByText('Perfil protegido')

    ).toBeInTheDocument()

  })


  test('WR06 - reacciona ante una revocacion de sesion', async () => {

    const { rerender } =
      render(<PortalPrueba />)

    expect(

      screen.getByText('Perfil protegido')

    ).toBeInTheDocument()

    useSesion.mockReturnValue(

      crearEstado({

        estado: 'SIN_SESION',

        autenticada: false,

        usuario: null,

        ultimoError: 'SESION_REVOCADA',

      })

    )

    rerender(<PortalPrueba />)

    expect(

      await screen.findByText(
        'Formulario de acceso'
      )

    ).toBeInTheDocument()

    expect(

      screen.queryByText('Perfil protegido')

    ).not.toBeInTheDocument()

  })


  test('WR07 - impide acceder durante una operacion incierta', async () => {

    useSesion.mockReturnValue(

      crearEstado({

        estado: 'RENOVACION_INCIERTA',

        autenticada: false,

        usuario: null,

      })

    )

    render(<PortalPrueba />)

    expect(

      await screen.findByText(
        'Formulario de acceso'
      )

    ).toBeInTheDocument()

  })


  test('WR08 - recupera el acceso despues de restaurar la sesion', () => {

    useSesion.mockReturnValue(

      crearEstado({

        estado: 'RESTAURANDO',

        inicializada: false,

        autenticada: false,

        usuario: null,

      })

    )

    const { rerender } =
      render(<PortalPrueba />)

    expect(

      screen.getByRole('status')

    ).toBeInTheDocument()

    useSesion.mockReturnValue(
      crearEstado()
    )

    rerender(<PortalPrueba />)

    expect(

      screen.getByText('Perfil protegido')

    ).toBeInTheDocument()

    expect(

      screen.queryByRole('status')

    ).not.toBeInTheDocument()

  })

})