
const express = require('express');

const app = express();
const PORT = 3000;

// Permitir recibir datos JSON
app.use(express.json());

// Arreglo de libros
let libros = [
    { id: 1, nombre: 'Cien años de soledad', autor: 'Gabriel García Márquez', genero: 'Novela' },
    { id: 2, nombre: 'El principito', autor: 'Antoine de Saint-Exupéry', genero: 'Fábula' },
    { id: 3, nombre: 'Don Quijote', autor: 'Miguel de Cervantes', genero: 'Aventura' }
];

// Ruta principal
app.get('/', (req, res) => {
    res.send('¡Servidor API REST funcionando correctamente!');
});

// 1. GET: Obtener todos los libros
app.get('/api/recursos', (req, res) => {
    res.json(libros);
});

// 2. GET: Obtener un libro por ID
app.get('/api/recursos/:id', (req, res) => {
    const libro = libros.find(l => l.id === Number(req.params.id));

    if (!libro) {
        return res.status(404).json({ mensaje: 'Libro no encontrado' });
    }

    res.json(libro);
});

// 3. POST: Agregar un nuevo libro
app.post('/api/recursos', (req, res) => {
    const nuevoLibro = {
        id: libros.length > 0 ? Math.max(...libros.map(l => l.id)) + 1 : 1,
        nombre: req.body.nombre,
        autor: req.body.autor,
        genero: req.body.genero
    };

    libros.push(nuevoLibro);

    res.status(201).json(nuevoLibro);
});

// 4. PUT: Actualizar un libro
app.put('/api/recursos/:id', (req, res) => {
    const libro = libros.find(l => l.id === Number(req.params.id));

    if (!libro) {
        return res.status(404).json({ mensaje: 'Libro no encontrado' });
    }

    libro.nombre = req.body.nombre ?? libro.nombre;
    libro.autor = req.body.autor ?? libro.autor;
    libro.genero = req.body.genero ?? libro.genero;

    res.json(libro);
});

// 5. DELETE: Eliminar un libro
app.delete('/api/recursos/:id', (req, res) => {
    const indice = libros.findIndex(l => l.id === Number(req.params.id));

    if (indice === -1) {
        return res.status(404).json({ mensaje: 'Libro no encontrado' });
    }

    libros.splice(indice, 1);

    res.json({ mensaje: 'Libro eliminado correctamente' });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});
