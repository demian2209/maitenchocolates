require('dotenv').config();

const express = require('express');
const path = require('path');
const rateLimit = require('express-rate-limit');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;
app.set('trust proxy', 1);

// Validar variables de entorno
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  console.error('ERROR: Faltan las variables SUPABASE_URL o SUPABASE_KEY');
  process.exit(1);
}

// IMPORTANTE: SUPABASE_KEY debe ser la clave "anon" (pública), NUNCA la "service_role".
// La tabla "contacto" tiene RLS habilitado y solo permite INSERT a este rol.
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Middleware
app.use(express.json({ limit: '10kb' })); // Límite de tamaño del body (evita payloads gigantes)
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(express.static('public'));

// ========================================
// Rate limit para el formulario de contacto
// ========================================
const contactoLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // máximo 5 envíos por IP en esa ventana
  message: {
    exito: false,
    mensaje: 'Has enviado demasiados mensajes. Intenta de nuevo en unos minutos.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limit más permisivo para reseñas (endpoint de lectura, cacheado igual)
const resenasLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false
});

// Ruta principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/views/index.html', (req, res) => {
  res.redirect('/');
});

// Ruta productos
app.get(['/productos', '/productos.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'productos.html'));
});

app.get('/views/productos.html', (req, res) => {
  res.redirect('/productos.html');
});

// ========================================
// API de contacto
// ========================================
app.post('/api/contacto', contactoLimiter, async (req, res) => {
  const { nombre, email, mensaje, honeypot } = req.body;

  // Honeypot: si este campo viene lleno, es un bot -> respondemos "éxito" falso
  // sin guardar nada, para no delatarle al bot que fue detectado
  if (honeypot) {
    return res.json({ exito: true, mensaje: 'Mensaje enviado correctamente' });
  }

  if (!nombre || !email || !mensaje) {
    return res.status(400).json({
      exito: false,
      mensaje: 'Todos los campos son requeridos'
    });
  }

  const nombreLimpio = String(nombre).trim().slice(0, 150);
  const emailLimpio = String(email).trim().slice(0, 150);
  const mensajeLimpio = String(mensaje).trim().slice(0, 500);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailLimpio)) {
    return res.status(400).json({
      exito: false,
      mensaje: 'Email inválido'
    });
  }

  if (nombreLimpio.length < 1 || mensajeLimpio.length < 1) {
    return res.status(400).json({
      exito: false,
      mensaje: 'Todos los campos son requeridos'
    });
  }

  try {
    const { error } = await supabase
      .from('contacto')
      .insert([{ nombre: nombreLimpio, email: emailLimpio, mensaje: mensajeLimpio }]);

    if (error) {
      console.error('Error Supabase al guardar contacto:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al enviar el mensaje'
      });
    }

    res.json({
      exito: true,
      mensaje: 'Mensaje enviado correctamente'
    });

  } catch (error) {
    console.error('Error servidor en /api/contacto');
    res.status(500).json({
      exito: false,
      mensaje: 'Error en el servidor'
    });
  }
});

// ========================================
// API de reseñas de Google (con caché en memoria)
// ========================================
let cacheResenas = {
  data: null,
  timestamp: 0
};
const DURACION_CACHE_MS = 24 * 60 * 60 * 1000; // 24 horas

app.get('/api/resenas', resenasLimiter, async (req, res) => {
  const ahora = Date.now();

  // Si hay caché vigente, se sirve directo sin llamar a Google
  if (cacheResenas.data && (ahora - cacheResenas.timestamp) < DURACION_CACHE_MS) {
    return res.json(cacheResenas.data);
  }

  const PLACE_ID = process.env.GOOGLE_PLACE_ID;
  const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

  if (!PLACE_ID || !API_KEY) {
    // Si hay caché vieja disponible, mejor servir eso que nada
    if (cacheResenas.data) {
      return res.json(cacheResenas.data);
    }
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

      // Guardar en caché
      cacheResenas = { data: data.result, timestamp: ahora };

      res.json(data.result);
    } else {
      console.error('Error Google API:', data.status);

      // Si falla Google pero hay caché vieja, servir esa en vez de error
      if (cacheResenas.data) {
        return res.json(cacheResenas.data);
      }
      res.status(400).json({
        error: 'Error al obtener reseñas'
      });
    }
  } catch (error) {
    console.error('Error al consultar Google Places API');

    if (cacheResenas.data) {
      return res.json(cacheResenas.data);
    }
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