export default function BrandLogo({ size = 80, className = '', decorative = false }) {
  return <img src="/geovoluntario-logo.svg" width={size} height={size}
    className={className} alt={decorative ? '' : 'GeoVoluntario'}
    aria-hidden={decorative ? true : undefined} />
}
