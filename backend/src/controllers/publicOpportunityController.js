const repository = require('../repositories/publicOpportunityRepository');
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

exports.listarDestacadas = async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    return res.json({ oportunidades: await repository.listarDestacadas() });
  } catch (error) {
    console.error('Error al consultar oportunidades públicas:', error.message);
    return res.status(500).json({ error: 'No se pudieron consultar las oportunidades' });
  }
};
exports.obtenerPorId = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const id = req.params.id;
  if (!uuid.test(id)) return res.status(404).json({ error: 'Oportunidad no disponible' });
  try {
    const oportunidad = await repository.obtenerPorId(id);
    if (!oportunidad) return res.status(404).json({ error: 'Oportunidad no disponible' });
    return res.json({ oportunidad });
  } catch (error) {
    console.error('Error al consultar oportunidad pública:', error.message);
    return res.status(500).json({ error: 'No se pudo consultar la oportunidad' });
  }
};
