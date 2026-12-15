import { oportunidadesPropiasPerfil } from '../utils/oportunidadesPropiasPerfil.js'
import { normalizarUbicacionInstitucional } from '../components/perfiles/modular/ubicacionInstitucional.js'
import { perfilesVersionados, versionado, cargarBorrador, subirRecursoVersionado } from './perfilVersionadoWebService.js'
import {

    apiFetch,

    apiFetchAutenticado,

} from './apiClient.js'

async function obtenerJson(path, options) {
  const response = await apiFetch(path, options)

    let data

    try {
    data = await response.json()
    } catch {
    data = {}
    }

  if (!response.ok) {
    const error = new Error(
      data.error || 'No se pudo completar la solicitud'
    )
    error.status = response.status
    throw error
  }

  return data
}

async function listarTiposActividad() {
  const data = await obtenerJson(
    '/public/tipos-actividad'
  )

  return data.tiposActividad || []
}

async function listarOrganizaciones(filtros = {}, { signal } = {}) {
  const params = new URLSearchParams()
  if (filtros.destacadas === true) params.set('destacadas', 'true')
  if (['nombre_desc', 'disponibilidad'].includes(filtros.orden)) params.set('orden', filtros.orden)

  if (filtros.nombre) {
    params.set('nombre', filtros.nombre)
  }

  const tiposActividad = Array.isArray(filtros.idTipoActividad)
    ? filtros.idTipoActividad
    : typeof filtros.idTipoActividad === 'string' && filtros.idTipoActividad.includes(',')
      ? filtros.idTipoActividad.split(',')
      : filtros.idTipoActividad
        ? [filtros.idTipoActividad]
        : []

  tiposActividad
    .map(tipo => String(tipo).trim())
    .filter(Boolean)
    .forEach(tipo => {
      params.append('id_tipo_actividad', tipo)
    })

  if (filtros.ubicacion) {
    params.set(
      'ubicacion',
      filtros.ubicacion
    )
  }

  const query = params.toString()

  const path = query
    ? `/public/organizaciones?${query}`
    : '/public/organizaciones'

  const data = await obtenerJson(path, { signal, cache: 'no-store' })

  return data.organizaciones || []
}

async function obtenerPerfilOrganizacion(
  slug,
  { signal } = {}
) {
  const data = await obtenerJson(
    `/public/organizaciones/${encodeURIComponent(
      slug
    )}`,
    { signal, cache: 'no-store' }
  )

  return data.perfil
}

// Consultar la organización autenticada, aunque todavía no haya publicado su página.
async function listarOportunidadesMiPerfil({ signal } = {}) {
  const respuesta = await apiFetchAutenticado('/oportunidades/mias', { signal, cache: 'no-store' })
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) throw Error(datos.error || 'No se pudieron consultar las oportunidades')
  return oportunidadesPropiasPerfil(datos.oportunidades)
}

async function obtenerMiPerfilOrganizacion() {




  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil',
      {
        headers: {
          
        },
      }
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo obtener el perfil institucional'
    )

  }


  if (!data.perfil) {
    return null
  }
  if (perfilesVersionados) data = await cargarBorrador(data)


  return {
    ...data.perfil,

    organizacion:
      data.organizacion || null,

    ubicacion_institucional: normalizarUbicacionInstitucional(data.organizacion?.ubicacion),

    ubicacion_aproximada:
      data.organizacion
        ?.ubicacion
        ? {
            localidad:
              data.organizacion
                .ubicacion
                .localidad ||
              null,

            provincia:
              data.organizacion
                .ubicacion
                .provincia ||
              null,
          }
        : null,
  }

}

async function actualizarMiPerfilOrganizacion(
  datos, revision
) {
  if (perfilesVersionados) return versionado('/identidad','PATCH',{ revision, datos: {
    nombre_visible: datos.nombreVisible, descripcion_publica: datos.descripcionPublica,
    email_contacto_publico: datos.emailContactoPublico, telefono_contacto_publico: datos.telefonoContactoPublico,
    sitio_web_url: datos.sitioWebUrl, redes_sociales: datos.redesSociales, horario_atencion: datos.horarioAtencion
  } })


  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil',
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',

          
            
        },

        body:
          JSON.stringify(
            datos
          ),
      }
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo actualizar el perfil institucional'
    )

  }


  return data.perfil

}

async function crearMiPerfilOrganizacion() {




  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil',
      {
        method: 'POST',

        headers: {
         
        },
      }
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo crear el perfil institucional'
    )

  }


  return data.perfil

}

async function listarPlantillasPerfil() {

 


  const response =
    await apiFetchAutenticado(
      '/organizaciones/plantillas-perfil',
      {
        headers: {
          
        },
      }
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudieron consultar las plantillas'
    )

  }


  return data.plantillas || []

}

async function actualizarPlantillaMiPerfil(
  codigoPlantilla, revision
) {
  if (perfilesVersionados) return versionado('/plantilla','PATCH',{ revision, codigo: codigoPlantilla })

  


  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/plantilla',
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',

          
        },

        body:
          JSON.stringify({
            codigoPlantilla,
          }),
      }
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo actualizar la plantilla'
    )

  }


  return data.perfil

}

async function subirLogoPerfil(
  archivo, textoAlternativo = '', revision
) {
  if (perfilesVersionados) return subirRecursoVersionado('LOGO',archivo,textoAlternativo,revision)




  const formData =
    new FormData()


  formData.append(
    'imagen',
    archivo
  )


  formData.append(
    'textoAlternativo',
    textoAlternativo
  )


  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/imagenes/logo',
      {
        method: 'PATCH',

        headers: {
       
        },

        body:
          formData,
      }
    )


  const data =
    await response.json()


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo subir el logo'
    )

  }


  return data.imagen

}

async function subirPortadaPerfil(
  archivo, textoAlternativo = '', revision
) {
  if (perfilesVersionados) return subirRecursoVersionado('PORTADA',archivo,textoAlternativo,revision)



  const formData =
    new FormData()


  formData.append(
    'imagen',
    archivo
  )


  formData.append(
    'textoAlternativo',
    textoAlternativo
  )


  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/imagenes/portada',
      {
        method: 'PATCH',

        headers: {
       
        },

        body:
          formData,
      }
    )


  const data =
    await response.json()


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo subir la portada'
    )

  }


  return data.imagen

}

async function agregarImagenGaleriaPerfil(
  archivo, textoAlternativo = '', revision
) {
  if (perfilesVersionados) return subirRecursoVersionado('GALERIA',archivo,textoAlternativo,revision)



  const formData =
    new FormData()


  formData.append(
    'imagen',
    archivo
  )


  formData.append(
    'textoAlternativo',
    textoAlternativo
  )


  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/imagenes/galeria',
      {
        method: 'POST',

        headers: {
          
        },

        body:
          formData,
      }
    )


  const data =
    await response.json()


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo agregar la imagen a la galería'
    )

  }


  return data.imagen

}

async function eliminarImagenGaleriaPerfil(
  idImagen, revision
) {
  if (perfilesVersionados) return versionado(`/imagenes/${encodeURIComponent(idImagen)}`,'DELETE',{ revision })

  


  const response =
    await apiFetchAutenticado(
      `/organizaciones/mi-perfil/imagenes/galeria/${idImagen}`,
      {
        method: 'DELETE',

        headers: {
         
        },
      }
    )


  const data =
    await response.json()


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo eliminar la imagen'
    )

  }


  return data

}

async function guardarSeccionPerfil(
  tipo, datos, revision
) {
  if (perfilesVersionados) return versionado(`/secciones/${encodeURIComponent(tipo)}`,'PATCH',{ revision, datos })




  const response =
    await apiFetchAutenticado(
      `/organizaciones/mi-perfil/secciones/${tipo}`,
      {
        method: 'PATCH',

        headers: {
          
          'Content-Type':
            'application/json',
        },

        body:
          JSON.stringify(
            datos
          ),
      }
    )


  const data =
    await response.json()


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo guardar la sección'
    )

  }


  return data.seccion
}

async function actualizarOrdenSeccionesMiPerfil(
  secciones, revision, ids
) {
  if (perfilesVersionados) return versionado('/orden','PATCH',{ revision, ids })

  

  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/orden-secciones',
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',

          
        },

        body:
          JSON.stringify({
            secciones,
          }),
      }
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo actualizar el orden de las secciones'
    )

  }


  return data.secciones || []

}

async function publicarMiPerfil(revision) {
  if (perfilesVersionados) return versionado('/publicar','PATCH',{ revision })

  

  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/publicar',
      {
        method: 'PATCH',

        headers: {
          
        },
      }
    )


  const data =
    await response.json()


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo publicar el perfil'
    )

  }


  return data.perfil
}


async function retirarMiPerfil(revision) {
  if (perfilesVersionados) return versionado('/retirar','PATCH',{ revision })

 



  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/retirar',
      {
        method: 'PATCH',

        headers: {
         
        },
      }
    )


  const data =
    await response.json()


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo retirar el perfil'
    )

  }


  return data.perfil
}

// ======================================================
// ACTUALIZAR TIPOS DE ACTIVIDAD DEL PERFIL
// ACTIVIDAD 3.6.5
// ======================================================

async function actualizarTiposActividadMiPerfil(
  idsTiposActividad
) {

 


  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/tipos-actividad',
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',
        },

        body:
          JSON.stringify({
            idsTiposActividad,
          }),
      }
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudieron actualizar los tipos de actividad'
    )

  }


  return data.tiposActividad || []

}

// ======================================================
// CONSULTA DE UBICACIONES
// ACTIVIDAD 3.6.5
// ======================================================

async function buscarUbicaciones(
  texto
) {

  const response =
    await apiFetch(
      `/ubicaciones/buscar?q=${encodeURIComponent(
        texto
      )}`
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudieron buscar ubicaciones'
    )

  }


  return data.resultados || []

}

async function actualizarUbicacionMiPerfil(
  ubicacion
) {




  const response =
    await apiFetchAutenticado(
      '/organizaciones/mi-perfil/ubicacion',
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',
        },

        body:
          JSON.stringify(
            ubicacion
          ),
      }
    )


  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo actualizar la ubicación'
    )

  }


  return data.ubicacion

}

export {
  listarOrganizaciones,
  listarTiposActividad,
  obtenerPerfilOrganizacion,
  obtenerMiPerfilOrganizacion,
  listarOportunidadesMiPerfil,
  actualizarMiPerfilOrganizacion,
  crearMiPerfilOrganizacion,
  listarPlantillasPerfil,
  actualizarPlantillaMiPerfil,
  subirLogoPerfil,
  subirPortadaPerfil,
  agregarImagenGaleriaPerfil,
  eliminarImagenGaleriaPerfil,
  guardarSeccionPerfil,
  actualizarOrdenSeccionesMiPerfil,
  publicarMiPerfil,
  retirarMiPerfil,
  actualizarTiposActividadMiPerfil,
  buscarUbicaciones,
  actualizarUbicacionMiPerfil,
}
