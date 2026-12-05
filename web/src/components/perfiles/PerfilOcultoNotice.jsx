// ======================================================
// AVISO DE PERFIL OCULTO ADMINISTRATIVAMENTE
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

function PerfilOcultoNotice({ perfil }) {

  if (perfil?.estado_publicacion !== 'OCULTO') {

    return null

  }

  const motivo =
    typeof perfil.motivo_ocultamiento === 'string'
      ? perfil.motivo_ocultamiento.trim()
      : ''

  return (

    <aside

      role="status"

      aria-label="Aviso de moderación administrativa"

      style={{
        backgroundColor: '#FEF3C7',
        border: '1px solid #FDE68A',
        borderRadius: '0.75rem',
        padding: '1rem 1.25rem',
        marginTop: '1.25rem',
        lineHeight: 1.6,
        overflowWrap: 'anywhere',
      }}

    >

      <h3
        style={{
          margin: '0 0 0.5rem',
          color: '#92400E',
          fontSize: '1rem',
        }}
      >

        Perfil público oculto

      </h3>


      <p
        style={{
          margin: '0 0 0.75rem',
          color: '#374151',
        }}
      >

        La administración ha restringido
        la publicación de tu perfil.

      </p>


      <strong
        style={{
          color: '#1F2937',
        }}
      >

        Motivo del ocultamiento

      </strong>


      <p
        style={{
          margin: '0.25rem 0 0.75rem',
          color: '#1F2937',
          whiteSpace: 'pre-wrap',
        }}
      >

        {motivo || 'No se informó un motivo.'}

      </p>


      <p
        style={{
          margin: 0,
          color: '#374151',
          fontSize: '0.9rem',
        }}
      >

        Podés editar y guardar tu perfil.
        Contactá con la administración para resolver
        esta situación y solicitar su rehabilitación.

      </p>

    </aside>

  )

}

export default PerfilOcultoNotice