const { Router } = require("express");
const LoteService = require("../services/lote.service");

const router = Router();
const loteService = new LoteService();

//Ruta para listar todos los lotes
router.get('/', async(req,res) => {
    try {
        const lotes = await loteService.getAll();
        const loteResponse = lotes.map((item) => item.getValues())

        if(loteResponse.length === 0){
            return res.status(404).json({
                message: 'No hay Lotes registrados aun'
            });
        }
        res.json(loteResponse);
    } catch (error) {
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        });
    }
})

//Ruta para listar un lote por id
router.get('/:id', async(req,res) => {
    try {
        const {id} = req.params;
        const lote = await loteService.getById(id);

        if(!lote){
            return res.status(404).json({
                message: 'Lote no encontrado'
            })
        }
        res.json(lote.getValues());
    } catch (error) {
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        });
    }
})

//Ruta para crear lote
router.post('/', async(req,res) => {
    try {
        const loteNuevo = await loteService.create(req.body);
        const loteResponse = loteNuevo.getValues ? loteNuevo.getValues() : loteNuevo;

        if(!loteNuevo){
            return res.status(409).json({
                message: 'Error al crear el lote'
            });
        }

        res.status(201).json({
            message: 'Lote creado exitosamente',
            data: loteResponse
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        });
    }
})

//Ruta para eliminar lote
router.delete('/:id', async(req,res) =>{
    try {
        const {id} = req.params;
        const lote = await loteService.delete(id);

        if(!lote){
            return res.status(404).json({
                message: 'Lote no encontrado'
            });
        }

        res.json({
            message : 'Lote eliminado con exito',
            data:  lote.getValues()
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        });
    }
})
module.exports = router;