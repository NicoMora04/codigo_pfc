// Construct only fixed-provider embed URLs, never arbitrary iframe destinations.
export function videoEmbed(value) {
  if(typeof value!=='string'||/[\s\\]/.test(value))return null
  try {
    const u=new URL(value)
    if(u.protocol!=='https:'||u.username||u.password||u.port)return null
    let id
    if(['youtube.com','www.youtube.com'].includes(u.hostname)&&u.pathname==='/watch')id=u.searchParams.get('v')
    else if(u.hostname==='youtu.be'&&/^\/[\w-]{11}$/.test(u.pathname))id=u.pathname.slice(1)
    else if(u.hostname==='vimeo.com'&&/^\/[0-9]{1,12}$/.test(u.pathname))return `https://player.vimeo.com/video/${u.pathname.slice(1)}?dnt=1&autoplay=0`
    return /^[\w-]{11}$/.test(id||'')?`https://www.youtube-nocookie.com/embed/${id}?autoplay=0`:null
  }catch{return null}
}
