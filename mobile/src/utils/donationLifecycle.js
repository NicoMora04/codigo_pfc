// Flujo vigente de donaciones (migración 028).
// COORDINADA se reconoce solo al presentar datos anteriores a la migración.
export const DONATION_STATES = [
  { value: null, label: 'Todas' },
  { value: 'PENDIENTE', label: 'Pendientes' },
  { value: 'ACEPTADA', label: 'Aceptadas' },
  { value: 'RECIBIDA', label: 'Recibidas' },
  { value: 'RECHAZADA', label: 'Rechazadas' },
];

export function normalizarEstadoDonacion(estado) {
  return estado === 'COORDINADA' ? 'ACEPTADA' : estado;
}

export function muestraCoordinacionDonacion(estado) {
  const actual = normalizarEstadoDonacion(estado);
  return actual === 'ACEPTADA' || actual === 'RECIBIDA';
}

const STANDARD_STEPS = [
  {
    id: 'REGISTRADA',
    title: 'Donación registrada',
    description: 'El aporte fue registrado.',
    icon: 'checkmark-outline',
  },
  {
    id: 'ACEPTADA',
    title: 'Donación aceptada',
    description: 'La organización acepta el aporte y coordina la entrega.',
    icon: 'checkmark-outline',
  },
  {
    id: 'RECIBIDA',
    title: 'Donación recibida',
    description: 'La organización confirma la recepción.',
    icon: 'checkmark-done-outline',
  },
];

const STATUS_INDEX = {
  PENDIENTE: 0,
  ACEPTADA: 1,
  RECIBIDA: 2,
};

export function construirEtapasDonacion(estado) {
  const actual = normalizarEstadoDonacion(estado);

  if (actual === 'RECHAZADA') {
    return [
      { ...STANDARD_STEPS[0], visualState: 'completed' },
      {
        id: 'RECHAZADA',
        title: 'Donación rechazada',
        description: 'La organización no pudo aceptar el aporte.',
        icon: 'close-outline',
        visualState: 'rejected',
      },
    ];
  }

  const indice = Object.hasOwn(STATUS_INDEX, actual)
    ? STATUS_INDEX[actual]
    : undefined;

  return STANDARD_STEPS.map((etapa, index) => ({
    ...etapa,
    visualState: indice === undefined
      ? 'pending'
      : index < indice
        ? 'completed'
        : index === indice
          ? 'current'
          : 'pending',
  }));
}
