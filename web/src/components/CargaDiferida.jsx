import { Component, Suspense } from 'react'

class LimiteCarga extends Component {
  state = { fallo: false }

  static getDerivedStateFromError() {
    return { fallo: true }
  }

  render() {
    if (!this.state.fallo) return this.props.children
    return (
      <main className="site-container">
        <div className="error-state" role="alert" style={{marginTop:'3rem'}}>
          <p>No se pudo cargar esta pantalla.</p>
          <p>Comprobá tu conexión. Si estabas editando, los cambios sin guardar podrían perderse al salir o recargar.</p>
          <button type="button" className="primary-button" onClick={() => window.location.reload()}>Volver a cargar</button>
          {this.props.onVolver && <button type="button" className="secondary-button" onClick={this.props.onVolver}>Volver a Mi perfil</button>}
        </div>
      </main>
    )
  }
}

export default function CargaDiferida({mensaje, onVolver, children}) {
  return (
    <LimiteCarga onVolver={onVolver}>
      <Suspense fallback={<main className="site-container"><div className="loading-state" role="status" style={{marginTop:'3rem'}}>{mensaje}</div></main>}>
        {children}
      </Suspense>
    </LimiteCarga>
  )
}
