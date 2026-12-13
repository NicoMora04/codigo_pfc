import { createContext } from 'react'

// El portal real usa un data router. Las vistas aisladas de pruebas y diseño
// pueden usar MemoryRouter sin invocar useBlocker fuera de un data router.
export const NavegacionProtegidaContext = createContext(false)
