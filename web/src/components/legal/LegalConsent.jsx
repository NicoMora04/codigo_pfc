import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Link,useLocation,useNavigate} from 'react-router-dom'
import {apiFetch} from '../../services/apiClient.js'
import './legal.css'

const empty={acepta_terminos:false,lee_privacidad:false,mayor_de_edad:false}
const fields=[['acepta_terminos','He leído y acepto los Términos y condiciones de uso.'],['lee_privacidad','He leído la Política de privacidad.'],['mayor_de_edad','Declaro tener 18 años o más y, si represento a una organización, estar autorizado/a.']]
const documents={
  terminos:{path:'/terminos-y-condiciones',title:'Términos y condiciones de uso'},
  privacidad:{path:'/politica-de-privacidad',title:'Política de privacidad'},
}
async function json(response) {
  const data=await response.json()
  if(!response.ok) throw new Error(data.error||'No se pudo cargar la información legal.')
  return data
}
function useLegalDocuments() {
  const [docs,setDocs]=useState(null)
  const [error,setError]=useState('')
  const [attempt,setAttempt]=useState(0)
  useEffect(()=>{
    const controller=new AbortController()
    setDocs(null);setError('')
    apiFetch('/auth/legal',{signal:controller.signal}).then(json)
      .then(data=>{if(!controller.signal.aborted)setDocs(data)})
      .catch(()=>{if(!controller.signal.aborted)setError('No pudimos cargar los documentos. Volvé a intentar.')})
    return ()=>controller.abort()
  },[attempt])
  return {docs,error,reload:()=>{setDocs(null);setError('');setAttempt(n=>n+1)}}
}
export function useLegalConsent() {
  const legal=useLegalDocuments()
  const [values,setValues]=useState(empty)
  const docs=legal.docs
  return {...legal,values,ready:Boolean(docs&&(docs.obligatorio===false||(docs.obligatorio===true&&Object.keys(empty).every(k=>values[k])))),
    reset:()=>setValues(empty),reload:()=>{setValues(empty);legal.reload()},
    toggle:(k,v)=>setValues(old=>({...old,[k]:v})),
    payload:docs?.obligatorio?{...values,version_terminos:docs.terminos.version,version_privacidad:docs.privacidad.version}:undefined}
}
export function LegalLinks({desdeRegistro=false,onOpenDocument}) {
  return <nav className="gv-legal-links" aria-label="Información legal">
    {Object.values(documents).map(doc=><Link key={doc.path} to={desdeRegistro?'/registro-voluntario'+doc.path:doc.path} state={desdeRegistro?{desdeRegistro:true}:undefined} onClick={onOpenDocument}>{doc.title}</Link>)}
  </nav>
}
export function LegalFields({legal,disabled=false,onOpenDocument}) {
  if(legal.error) return <div className="gv-legal-box"><p role="status">{legal.error}</p><button className="gv-legal-retry" type="button" onClick={legal.reload}>Reintentar</button></div>
  if(!legal.docs) return <p role="status">Cargando información legal…</p>
  if(!legal.docs.habilitado) return null
  return <fieldset className="gv-legal-box" disabled={disabled}>
    <legend>Términos y privacidad</legend>
    <LegalLinks desdeRegistro onOpenDocument={onOpenDocument}/>
    {legal.docs.obligatorio&&fields.map(([key,label])=><label key={key} className="gv-legal-checkbox"><input type="checkbox" checked={legal.values[key]} onChange={e=>legal.toggle(key,e.target.checked)} required/><span>{label}</span></label>)}
  </fieldset>
}

export function LegalPage({tipo,desdeRegistro=false}) {
  const location=useLocation()
  const navigate=useNavigate()
  const headingRef=useRef(null)
  const legal=useLegalDocuments()
  useLayoutEffect(()=>{
    if(desdeRegistro) {
      window.scrollTo(0,0)
      headingRef.current?.focus({preventScroll:true})
    }
  },[tipo,desdeRegistro])
  const doc=legal.docs?.[tipo]
  const other=documents[tipo==='terminos'?'privacidad':'terminos']
  return <main className={`site-container gv-legal-page${desdeRegistro?' gv-legal-from-register':''}`}>
    {desdeRegistro
      ? <Link to="/registro-voluntario" replace className="gv-legal-back"
          onClick={e=>{if(location.state?.desdeRegistro && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && e.button===0){e.preventDefault();navigate(-1)}}}>Volver al registro</Link>
      : <Link to="/organizaciones" className="gv-legal-back">Volver al directorio</Link>}
    <article className="gv-legal-document">
      <header className="gv-legal-document-header">
        <h1 ref={headingRef} tabIndex={desdeRegistro?-1:undefined}>{documents[tipo].title}</h1>
        {doc&&<p className="gv-legal-version">Versión: {doc.version}</p>}
      </header>
      {legal.error?<><p role="alert">{legal.error}</p><button className="gv-legal-retry" type="button" onClick={legal.reload}>Reintentar</button></>:!legal.docs?<p role="status">Cargando información legal…</p>:!doc?<p>Información legal aún no publicada.</p>:<>
        {doc.secciones.map(s=><section key={s.titulo}><h2>{s.titulo}</h2><p>{s.texto}</p></section>)}
        <div className="gv-legal-document-footer"><Link to={desdeRegistro?'/registro-voluntario'+other.path:other.path} replace={desdeRegistro} state={desdeRegistro?location.state:undefined}>{other.title}</Link></div>
      </>}
    </article>
  </main>
}
