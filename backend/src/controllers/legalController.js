const legal = require('../services/legalService');

exports.documentos = async (_req,res) => {
    res.set('Cache-Control','no-store');
    try { res.json(legal.obtenerDocumentos()); }
    catch (e) { res.status(e.status || 500).json({error: e.status ? e.message : 'No se pudo consultar la información legal.'}); }
};
