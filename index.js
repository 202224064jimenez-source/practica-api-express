require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const conectarDB = require('./config/db');

const multer = require('multer');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json());

// Modelo de libros para MongoDB
const libroSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    autor: {
        type: String,
        required: true
    },
    genero: {
        type: String,
        required: true
    }
});

const Libro = mongoose.model('Libro', libroSchema);

// Importar archivos JSON y CSV
app.post('/api/recursos/importar', upload.single('archivo'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ mensaje: 'No se recibió ningún archivo' });
    }

    const extension = path.extname(req.file.originalname).toLowerCase();

    try {
        let registros = [];

        if (extension === '.json') {
            const contenido = fs.readFileSync(req.file.path, 'utf8');
            registros = JSON.parse(contenido);

        } else if (extension === '.csv') {
            registros = await new Promise((resolve, reject) => {
                const filas = [];

                fs.createReadStream(req.file.path)
                    .pipe(csv())
                    .on('data', (fila) => filas.push(fila))
                    .on('end', () => resolve(filas))
                    .on('error', reject);
            });

        } else {
            return res.status(400).json({
                mensaje: 'Formato no válido. Utiliza JSON o CSV.'
            });
        }

        if (!Array.isArray(registros) || registros.length === 0) {
            throw new Error('El archivo no contiene registros válidos');
        }

        const resultado = await Libro.insertMany(registros);

        res.status(200).json({
            mensaje: 'Importación exitosa',
            totalInsertados: resultado.length
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al importar los datos',
            error: error.message
        });

    } finally {
        if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
    }
});








// Ruta principal
app.get('/', (req, res) => {
    res.send('¡Servidor API REST funcionando correctamente!');
});

// 1. GET: Obtener todos los libros
app.get('/api/recursos', async (req, res) => {
    try {
        const libros = await Libro.find();
        res.json(libros);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al consultar libros' });
    }
});

// 2. GET: Obtener un libro por ID
app.get('/api/recursos/:id', async (req, res) => {
    try {
        const libro = await Libro.findById(req.params.id);

        if (!libro) {
            return res.status(404).json({ mensaje: 'Libro no encontrado' });
        }

        res.json(libro);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al buscar el libro' });
    }
});

// 3. POST: Registrar un libro
app.post('/api/recursos', async (req, res) => {
    try {
        const nuevoLibro = new Libro({
            nombre: req.body.nombre,
            autor: req.body.autor,
            genero: req.body.genero
        });

        const libroGuardado = await nuevoLibro.save();

        res.status(201).json(libroGuardado);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al registrar el libro' });
    }
});

// 4. PUT: Actualizar un libro
app.put('/api/recursos/:id', async (req, res) => {
    try {
        const libroActualizado = await Libro.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!libroActualizado) {
            return res.status(404).json({ mensaje: 'Libro no encontrado' });
        }

        res.json(libroActualizado);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar el libro' });
    }
});


// 5. DELETE: Eliminar un libro
app.delete('/api/recursos/:id', async (req, res) => {
    try {
        const libroEliminado = await Libro.findByIdAndDelete(req.params.id);

        if (!libroEliminado) {
            return res.status(404).json({ mensaje: 'Libro no encontrado' });
        }

        res.json({ mensaje: 'Libro eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar el libro' });
    }
});

// Exportar registros en formato JSON o CSV
app.get('/api/recursos/exportar/:formato', async (req, res) => {
    try {
        const libros = await Libro.find().lean();
        const formato = req.params.formato.toLowerCase();

        if (formato === 'json') {
            res.setHeader(
                'Content-Disposition',
                'attachment; filename=datos_exportados.json'
            );
            res.setHeader('Content-Type', 'application/json');

            return res.json(libros);
        }

        if (formato === 'csv') {
            const encabezados = ['nombre', 'autor', 'genero'];
            const filas = [encabezados.join(',')];

            libros.forEach(libro => {
                const valores = encabezados.map(campo =>
                    `"${String(libro[campo] ?? '').replace(/"/g, '""')}"`
                );

                filas.push(valores.join(','));
            });

            const csvData = '\uFEFF' + filas.join('\n');

            res.setHeader(
                'Content-Disposition',
                'attachment; filename=datos_exportados.csv'
            );
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');

            return res.send(csvData);
        }

        return res.status(400).json({
            mensaje: 'Formato no válido. Usa json o csv.'
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al exportar los datos',
            error: error.message
        });
    }
});

// Conectar base de datos e iniciar servidor
conectarDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor funcionando en http://localhost:${PORT}`);
    });
});