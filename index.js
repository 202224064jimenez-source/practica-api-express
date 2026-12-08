require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const conectarDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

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

// Conectar base de datos e iniciar servidor
conectarDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor funcionando en http://localhost:${PORT}`);
    });
});
