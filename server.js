// server.js
require('dotenv').config(); // AGREGAR ESTA LÍNEA AL INICIO


const express = require('express');
const path = require('path');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Ruta principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Ruta alternativa para /views/index.html (por si se accede directamente)
app.get('/views/index.html', (req, res) => {
  res.redirect('/');
});

// API de ejemplo - obtener datos
app.get('/api/datos', (req, res) => {
  res.json({
    mensaje: 'Hola desde el servidor Node.js',
    timestamp: new Date().toISOString(),
    datos: [
      { id: 1, nombre: 'Proyecto 1', descripcion: 'Aplicación web' },
      { id: 2, nombre: 'Proyecto 2', descripcion: 'API REST' },
      { id: 3, nombre: 'Proyecto 3', descripcion: 'Base de datos' }
    ]
  });
});

// API POST de ejemplo
app.post('/api/contacto', (req, res) => {
  const { nombre, email, mensaje } = req.body;
  console.log('Formulario recibido:', { nombre, email, mensaje });
  res.json({ 
    exito: true, 
    mensaje: 'Formulario recibido correctamente' 
  });
});

// API para obtener reseñas de Google
app.get('/api/resenas', async (req, res) => {
  const PLACE_ID = process.env.GOOGLE_PLACE_ID;  
  const API_KEY = process.env.GOOGLE_PLACES_API_KEY;  
  
  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${PLACE_ID}&fields=reviews,rating,user_ratings_total,name&key=${API_KEY}&language=es`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'OK') {
      console.log('Total reseñas obtenidas de Google:', data.result.reviews?.length || 0);
      
      if (data.result.reviews) {
        // Ordenar por rating (mayor a menor) y luego por fecha
        const resenasOrdenadas = data.result.reviews
          .filter(r => r.rating >= 3)
          .sort((a, b) => {
            // Primero por rating (5 estrellas primero)
            if (b.rating !== a.rating) {
              return b.rating - a.rating;
            }
            // Si tienen mismo rating, por fecha más reciente
            return b.time - a.time;
          });
        
        console.log('Reseñas ordenadas por rating:', resenasOrdenadas.length);
        
        // Tomar las primeras 6
        data.result.reviews = resenasOrdenadas.slice(0, 6);
        console.log('Reseñas enviadas al cliente:', data.result.reviews.length);
        
        // Mostrar en consola para debug
        data.result.reviews.forEach((r, i) => {
          console.log(`${i+1}. ${r.author_name} - ${r.rating} estrellas`);
        });
      }
      
      res.json(data.result);
    } else {
      console.error('Error de Google API:', data.status, data.error_message);
      res.status(400).json({ error: 'Error al obtener reseñas', status: data.status });
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener reseñas de Google' });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});