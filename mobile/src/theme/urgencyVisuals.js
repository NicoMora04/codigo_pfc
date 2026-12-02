// ======================================================
// IDENTIDAD VISUAL DE LOS NIVELES DE URGENCIA
// ======================================================

const urgencyVisuals = {

  ALTA: {
    label: 'Urgencia alta',
    variant: 'error',
    icon: 'arrow-up-outline',
  },

  MEDIA: {
    label: 'Urgencia media',
    variant: 'warning',
    icon: 'remove-outline',
  },

  BAJA: {
    label: 'Urgencia baja',
    variant: 'neutral',
    icon: 'arrow-down-outline',
  },

};


export function getUrgencyVisual(urgencia) {

  const clave = String(
    urgencia ?? ''
  ).trim().toUpperCase();

  return urgencyVisuals[clave] || null;

}