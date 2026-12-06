import { createContext, useContext } from 'react';
// Fuera de un panel no existe una restricción adicional de foco.
export const TabActivityContext = createContext(true);
export const TabActivityRefContext = createContext({ current: { active: true, generation: 0 } });
export default function useTabActive() { return useContext(TabActivityContext); }
// La referencia estable evita recalcular el mapa y las tarjetas al perder foco.
export function useTabActivityRef() { return useContext(TabActivityRefContext); }
