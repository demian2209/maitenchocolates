require('dotenv').config();

const express = require('express');
const path = require('path');
const fetch = require('node-fetch');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Validar variables de entorno
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  console.error('ERROR: Faltan las variables SUPABASE_URL o SUPABASE_KEY');
  process.exit(1);
}

// Inicializar Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Ruta principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/views/index.html', (req, res) => {
  res.redirect('/');
});

// API de contacto
app.post('/api/contacto', async (req, res) => {
  const { nombre, email, mensaje } = req.body;
  
  console.log('📩 Recibido:', { nombre, email, mensaje });
  
  if (!nombre || !email || !mensaje) {
    return res.status(400).json({ 
      exito: false, 
      mensaje: 'Todos los campos son requeridos' 
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      exito: false, 
      mensaje: 'Email inválido' 
    });
  }
  
  try {
    console.log('💾 Guardando en Supabase...');
    
    const { data, error } = await supabase
      .from('contacto')
      .insert([{ nombre, email, mensaje }])
      .select();
    
    if (error) {
      console.error('❌ Error Supabase:', error);
      return res.status(500).json({ 
        exito: false, 
        mensaje: 'Error al enviar el mensaje'
      });
    }
    
    console.log('✅ Contacto guardado:', data[0]);
    
    res.json({ 
      exito: true, 
      mensaje: 'Mensaje enviado correctamente'
    });
    
  } catch (error) {
    console.error('❌ Error servidor:', error);
    res.status(500).json({ 
      exito: false, 
      mensaje: 'Error en el servidor'
    });
  }
});

// API de reseñas de Google
app.get('/api/resenas', async (req, res) => {
  const PLACE_ID = process.env.GOOGLE_PLACE_ID;  
  const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

  if (!PLACE_ID || !API_KEY) {
    return res.status(500).json({ 
      error: 'Falta configuración de Google Places API' 
    });
  }
  
  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${PLACE_ID}&fields=reviews,rating,user_ratings_total,name&key=${API_KEY}&language=es`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'OK') {
      if (data.result.reviews) {
        const resenasOrdenadas = data.result.reviews
          .filter(r => r.rating >= 4)
          .sort((a, b) => {
            if (b.rating !== a.rating) return b.rating - a.rating;
            return b.time - a.time;
          });
        
        data.result.reviews = resenasOrdenadas.slice(0, 6);
      }
      
      res.json(data.result);
    } else {
      console.error('Error Google API:', data.status);
      res.status(400).json({ 
        error: 'Error al obtener reseñas'
      });
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      error: 'Error al obtener reseñas'
    });
  }
});

// Rutas para SEO
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(`# robots.txt para Maitén Chocolates

User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/

Sitemap: https://www.maitenchocolates.cl/sitemap.xml

User-agent: Googlebot
Allow: /

Crawl-delay: 1`);
});

app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.maitenchocolates.cl/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.maitenchocolates.cl/#menu</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://www.maitenchocolates.cl/#galeria</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.maitenchocolates.cl/#contacto</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`);
});

// ========================================
// MANEJO DE ERRORES 404 (AL FINAL)
// ========================================

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor: http://localhost:${PORT}`);
  console.log(`✅ Supabase conectado`);
});