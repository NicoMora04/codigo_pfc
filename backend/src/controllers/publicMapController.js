const repository = require('../repositories/publicMapRepository');
exports.listar = async (_req,res) => {
 res.set('Cache-Control','no-store');
 try { return res.json(await repository.listar()); }
 catch(error) { console.error('Error al consultar mapa público:',error.message); return res.status(500).json({error:'No se pudo consultar el mapa público'}); }
};
