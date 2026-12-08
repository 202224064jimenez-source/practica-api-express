
const API_URL = 'http://localhost:3000/api/recursos';

// Obtener los libros desde la API
async function cargarLibros() {
    try {
        const respuesta = await fetch(API_URL);
        const libros = await respuesta.json();

        mostrarTabla(libros);
        crearGrafica(libros);

    } catch (error) {
        document.getElementById('tabla-datos').innerHTML =
            'Error al conectar con la API. Verifica que el servidor esté funcionando.';
        console.error('Error:', error);
    }
}

// Mostrar los libros en una tabla
function mostrarTabla(libros) {
    const contenedor = document.getElementById('tabla-datos');

    if (libros.length === 0) {
        contenedor.innerHTML = '<p>No hay libros registrados.</p>';
        return;
    }

    let tabla = `
        <table>
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Autor</th>
                    <th>Género</th>
                </tr>
            </thead>
            <tbody>
    `;

    libros.forEach(libro => {
        tabla += `
            <tr>
                <td>${libro.nombre}</td>
                <td>${libro.autor}</td>
                <td>${libro.genero}</td>
            </tr>
        `;
    });

    tabla += `
            </tbody>
        </table>
    `;

    contenedor.innerHTML = tabla;
}


function crearGrafica(libros) {
    const conteoGeneros = {};

    libros.forEach(libro => {
        const genero = libro.genero;
        conteoGeneros[genero] = (conteoGeneros[genero] || 0) + 1;
    });

    const generos = Object.keys(conteoGeneros);
    const cantidades = Object.values(conteoGeneros);

    const contexto = document.getElementById('miGrafica');

    new Chart(contexto, {
        type: 'bar',
        data: {
            labels: generos,
            datasets: [{
                label: 'Cantidad de libros',
                data: cantidades
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

// Ejecutar la carga de información
cargarLibros();
