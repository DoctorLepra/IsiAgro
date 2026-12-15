const {Router} = require('express');
const FincaService = require('../services/finca.service');

const router = Router();
const fincaService = new FincaService();

//Ruta para listar todos las fincas
router.get('/', async(req,res) => {
    try {
        const fincas = await fincaService.getAll();
        const fincaResponse = fincas.map((item) => item.getValues());

        if(fincaResponse.length === 0){
            return res.status(404).json({
                message: 'No hay fincas registradas aun'
            });
        }
        res.json(fincaResponse);
    } catch (error) {
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        });
    }
});

//Ruta para listar una finca por ID
router.get('/:id', async(req,res) => {
    try {
        const {id} = req.params;
        const finca = await fincaService.getById(id);

        if(!finca){
            return res.status(404).json({
                message: 'Finca no encontrada'
            });
        }

        res.json(finca.getValues());
    } catch (error) {
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        });
    }
})

// Ruta para crear finca
router.post('/', async(req,res) => {
    try {
        const fincaNueva = await fincaService.create(req.body);
        const fincaResponse = fincaNueva.getValues ? fincaNueva.getValues() : fincaNueva;

        if(!fincaNueva){
            return res.status(409).json({
                message: 'Error al crear la finca'
            });
        }

        res.status(201).json({
            message: 'Finca creada exitosamente',
            data: fincaResponse
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        })
    }
})

//Ruta para eliminar finca
router.delete('/:id', async (req,res) => {
    try {
        const {id} = req.params;
        const finca = await fincaService.delete(id);

        if(!finca){
            return res.status(404).json({
                message: 'Finca no encontrada'
            });
        }
        res.json({
            message: 'Finca eliminada correctamente',
            data: finca.getValues()
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        })
    }
    
})

module.exports = router;