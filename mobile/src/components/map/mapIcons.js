// ======================================================
// ICONOGRAFÍA SVG PARA MARCADORES DE LEAFLET
// ======================================================

const mapIcons = {

  'people-outline': `
    <circle cx="9" cy="8" r="3"/>
    <path d="M3 20v-2a6 6 0 0 1 12 0v2"/>
    <path d="M16 5a3 3 0 0 1 0 6"/>
    <path d="M17 14a5 5 0 0 1 4 5v1"/>
  `,

  'book-outline': `
    <path d="M12 6C9 3 5 3 2 4v15
      c4-1 7 0 10 2
      c3-2 6-3 10-2V4
      c-3-1-7-1-10 2z"/>
    <path d="M12 6v15"/>
  `,

  'medkit-outline': `
    <rect x="3" y="7" width="18"
      height="14" rx="3"/>
    <path d="M8 7V5a2 2 0 0 1 2-2h4
      a2 2 0 0 1 2 2v2"/>
    <path d="M12 11v6"/>
    <path d="M9 14h6"/>
  `,

  'leaf-outline': `
    <path d="M20 3C9 3 4 8 4 15
      a5 5 0 0 0 5 5C16 20 20 12 20 3z"/>
    <path d="M3 22L15 10"/>
  `,

  'paw-outline': `
    <ellipse cx="5" cy="10" rx="2" ry="3"
      transform="rotate(-25 5 10)"/>
    <ellipse cx="10" cy="6" rx="2" ry="3"/>
    <ellipse cx="15" cy="6" rx="2" ry="3"/>
    <ellipse cx="20" cy="10" rx="2" ry="3"
      transform="rotate(25 20 10)"/>
    <path d="M12 13c-3 0-3 3-6 5
      -2 2 0 4 3 3l3-1 3 1
      c3 1 5-1 3-3-3-2-3-5-6-5z"/>
  `,

  'calendar-outline': `
    <rect x="3" y="5" width="18"
      height="16" rx="3"/>
    <path d="M7 3v4"/>
    <path d="M17 3v4"/>
    <path d="M3 10h18"/>
    <path d="M8 14h2"/>
    <path d="M14 14h2"/>
    <path d="M8 18h2"/>
  `,

  'heart-outline': `
    <path d="M20.8 5.8a5.5 5.5 0 0 0-7.8 0
      L12 6.9l-1-1.1a5.5 5.5 0 0 0-7.8 7.8
      L12 22l8.8-8.4a5.5 5.5 0 0 0 0-7.8z"/>
  `,

  'school-outline': `
    <path d="M2 9l10-6 10 6-10 6z"/>
    <path d="M6 12v6c3 3 9 3 12 0v-6"/>
    <path d="M22 9v7"/>
  `,

  'basket-outline': `
    <path d="M3 10h18l-2 10H5z"/>
    <path d="M7 10l5-7 5 7"/>
    <path d="M9 14v3"/>
    <path d="M15 14v3"/>
  `,

  'grid-outline': `
    <rect x="3" y="3" width="7"
      height="7" rx="1.5"/>
    <rect x="14" y="3" width="7"
      height="7" rx="1.5"/>
    <rect x="3" y="14" width="7"
      height="7" rx="1.5"/>
    <rect x="14" y="14" width="7"
      height="7" rx="1.5"/>
  `,
  'business-outline': `
  <rect x="4" y="3" width="16"
    height="18" rx="2"/>
  <path d="M8 7h2"/>
  <path d="M14 7h2"/>
  <path d="M8 11h2"/>
  <path d="M14 11h2"/>
  <path d="M8 15h2"/>
  <path d="M14 15h2"/>
  <path d="M10 21v-3h4v3"/>
`,

'location-outline': `
  <path d="M20 10c0 6-8 12-8 12
    S4 16 4 10a8 8 0 0 1 16 0z"/>
  <circle cx="12" cy="10" r="3"/>
`,

'navigate-outline': `
  <path d="M21 3L3 10l8 3
    3 8L21 3z"/>
`,

'checkmark-circle-outline': `
  <circle cx="12" cy="12" r="9"/>
  <path d="M8 12l3 3 5-6"/>
`,

'arrow-forward-outline': `
  <path d="M4 12h16"/>
  <path d="M14 6l6 6-6 6"/>
`,

'arrow-up-outline': `
  <path d="M12 20V4"/>
  <path d="M6 10l6-6 6 6"/>
`,

'arrow-down-outline': `
  <path d="M12 4v16"/>
  <path d="M6 14l6 6 6-6"/>
`,

'remove-outline': `
  <path d="M5 12h14"/>
`,

'information-circle-outline': `
  <circle cx="12" cy="12" r="9"/>
  <path d="M12 11v6"/>
  <circle cx="12" cy="7.5" r="0.7"
    fill="currentColor"/>
`,

};


// ======================================================
// OBTENER ICONO SVG
// ======================================================

export function getMapIcon(
  iconName,
  {
    color = '#FFFFFF',
    size = 21,
  } = {}
) {

  const contenido =

    Object.prototype.hasOwnProperty.call(
      mapIcons,
      iconName
    )

      ? mapIcons[iconName]

      : mapIcons['grid-outline'];


  return `

    <svg

      xmlns="http://www.w3.org/2000/svg"

      width="${size}"

      height="${size}"

      viewBox="0 0 24 24"

      fill="none"

      color="${color}"

      stroke="${color}"

      stroke-width="1.9"

      stroke-linecap="round"

      stroke-linejoin="round"

      aria-hidden="true"

    >

      ${contenido}

    </svg>

  `;

}