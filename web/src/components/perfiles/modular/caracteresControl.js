// Rechazar caracteres de control ASCII y DEL en destinos públicos.
export function tieneCaracteresControl(valor) {
  for (const caracter of valor) {
    const codigo = caracter.charCodeAt(0)

    if (codigo <= 31 || codigo === 127) return true
  }

  return false
}
