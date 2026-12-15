const express = require("express");
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

require('dotenv').config()

const fincasRouter = require('./routes/finca.routes'); 
const lotesRouter = require('./routes/lote.routes');

const app = express();

//Route inicial 
app.get('/api/status', (req, res)  => {res.send("Backend corriendo V1")});

//Midleware
app.use(morgan('dev'));
app.use(helmet({contentSecurityPolicy: false}));
app.use(express.static(path.join(__dirname, '../public')))
app.use(cors());
app.use(express.json());

//Route de fincas
app.use('/api/fincas', fincasRouter);

//Route de Lotes
app.use('/api/lotes', lotesRouter);

//Puerto del servidor
const PORT = process.env.PORT || process.env.APP_PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});

//Redireccionamiento 404 en caso de no encontrar la ruta especificada
app.use((req,res) => {
    res.status(404).json({
        error: "Ruta no encontrada"
    });
})