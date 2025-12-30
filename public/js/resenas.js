// public/js/resenas.js

let resenasData = [];
let currentPage = 0;

// Reseñas complementarias reales de Google
const resenasComplementarias = [
  {
    author_name: "Guia Sanvi",
    rating: 5,
    text: "Un lugar maravilloso en al medio del campo, una tranquilidad especial, grato ambiente, servicio muy amable y productos exquisitos, con ganas de volver varias veces. Muy cerca de la ciudad.",
    profile_photo_url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Ccircle cx='22' cy='22' r='22' fill='%23d4a574'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.35em' fill='white' font-size='18' font-weight='bold' font-family='Arial'%3EGS%3C/text%3E%3C/svg%3E",
    time: Math.floor(Date.now() / 1000) - 31536000
  },
  {
    author_name: "Victoria Lizana",
    rating: 5,
    text: "Una experiencia extremadamente maravillosa... en la mezcla del cacao, el aroma de aquella copa y que tu ojo tras un majestuoso lente puede observar más de 5000 estrellas... es quedar sin palabras.",
    profile_photo_url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Ccircle cx='22' cy='22' r='22' fill='%238d6e63'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.35em' fill='white' font-size='18' font-weight='bold' font-family='Arial'%3EVL%3C/text%3E%3C/svg%3E",
    time: Math.floor(Date.now() / 1000) - 31536000
  }
];

async function cargarResenas() {
  const container = document.getElementById('lista-resenas');
  const ratingContainer = document.getElementById('rating-general');
  
  if (!container || !ratingContainer) {
    console.error('❌ No se encontraron los contenedores de reseñas');
    return;
  }
  
  container.innerHTML = '<p style="text-align: center; padding: 2rem;">Cargando reseñas...</p>';
  
  try {
    const response = await fetch('/api/resenas');
    
    if (!response.ok) {
      throw new Error('Error al cargar reseñas');
    }
    
    const data = await response.json();
    console.log('✅ Datos recibidos de Google:', data);
    
    // Filtrar reseñas de 4-5 estrellas de Google
    let resenasGoogle = (data.reviews || []).filter(r => r.rating >= 4);
    console.log(`✅ Reseñas de Google (4-5 estrellas): ${resenasGoogle.length}`);
    
    // Si hay menos de 6, agregar complementarias
    if (resenasGoogle.length < 6) {
      const necesarias = 6 - resenasGoogle.length;
      resenasData = [...resenasGoogle, ...resenasComplementarias.slice(0, necesarias)];
      console.log(`✅ Agregadas ${necesarias} reseñas complementarias`);
    } else {
      resenasData = resenasGoogle.slice(0, 6);
    }
    
    console.log(`✅ Total de reseñas a mostrar: ${resenasData.length}`);




    // Agrega esto:
    console.log('=== VERIFICACIÓN DE FOTOS ===');
    resenasData.forEach((r, i) => {
      console.log(`${i+1}. ${r.author_name}`);
      console.log(`   Foto: ${r.profile_photo_url}`);
      console.log(`   Tipo: ${r.profile_photo_url?.includes('googleusercontent') ? 'Google' : 'SVG/Placeholder'}`);
    });








    
    // Mostrar todas las reseñas en consola
    resenasData.forEach((r, i) => {
      console.log(`${i+1}. ${r.author_name} - ${r.rating} ⭐`);
    });
    
    // Ocultar rating general
    ratingContainer.style.display = 'none';
    
    if (resenasData.length > 0) {
      mostrarResenas();
    } else {
      container.innerHTML = '<p style="text-align: center;">No hay reseñas disponibles.</p>';
    }
  } catch (error) {
    console.error('❌ Error:', error);
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <p>Error al cargar las reseñas</p>
        <button onclick="cargarResenas()" class="btn btn-primary">Reintentar</button>
      </div>
    `;
  }
}

function mostrarResenas() {
  const container = document.getElementById('lista-resenas');
  const totalPages = Math.ceil(resenasData.length / 3);
  const start = currentPage * 3;
  const resenasActuales = resenasData.slice(start, start + 3);
  
  // Primero crear el HTML
  const tarjetasHTML = resenasActuales.map((review, index) => {
    // Procesar URL de Google para agregar parámetro de tamaño correcto
    let photoUrl = review.profile_photo_url;
    if (photoUrl && photoUrl.includes('googleusercontent')) {
      // Limpiar parámetros existentes y agregar el correcto
      photoUrl = photoUrl.split('=s')[0] + '=s100-c';
      console.log(`Foto procesada para ${review.author_name}: ${photoUrl}`);
    }
    
    return `
      <div class="maiten_card_item_v0${(index % 3) + 1}">
        <span class="maiten_quote_icon_kq">&ldquo;</span>
        <p class="maiten_card_text_tm">${truncarTexto(review.text || 'Excelente experiencia en Maitén Chocolates.', 180)}</p>
        <div class="maiten_stars_container_s8">
          ${generarEstrellas(review.rating)}
        </div>
        <hr class="maiten_separator_0p">
        <div class="maiten_author_row_z9">
          <div class="maiten_avatar_circle_g${(index % 3) + 1}">
            <img 
              src="${photoUrl}" 
              alt="${review.author_name}"
              class="maiten_avatar_img_r8"
              data-index="${start + index}"
            >
          </div>
          <div class="maiten_author_text_w2">
            <div class="maiten_author_name_21">${review.author_name}</div>
            <div class="maiten_author_role_33">${getSubtitle(review)}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  container.innerHTML = `
    <div class="maiten_cards_wrap_3kz">
      ${tarjetasHTML}
    </div>
    
    <div class="maiten_controls_7m">
      <button class="maiten_control_btn_prev_4a" onclick="anteriorPagina()" ${currentPage === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
        ‹
      </button>
      
      <div class="maiten_indicator_2b">
        ${Array.from({length: Math.max(1, totalPages)}, (_, i) => 
          i === currentPage 
            ? '<span class="maiten_indicator_dot_active_6c"></span>'
            : '<span class="maiten_indicator_dot_inactive_6d"></span>'
        ).join('')}
      </div>
      
      <button class="maiten_control_btn_next_4b" onclick="siguientePagina()" ${currentPage >= totalPages - 1 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
        ›
      </button>
    </div>
  `;
  
  // Agregar event listeners para las imágenes después de que el DOM esté actualizado
  setTimeout(() => {
    const imagenes = container.querySelectorAll('.maiten_avatar_img_r8');
    imagenes.forEach((img, localIndex) => {
      img.addEventListener('error', function() {
        console.log(`Error cargando imagen para: ${this.alt}`);
        const reviewIndex = parseInt(this.getAttribute('data-index'));
        const review = resenasData[reviewIndex];
        const nombres = review.author_name.split(' ');
        const iniciales = nombres.length >= 2 
          ? nombres[0][0] + nombres[1][0] 
          : nombres[0].substring(0, 2);
        const colores = ['#d4a574', '#8d6e63', '#5d4037', '#9bbf8f', '#ba9377'];
        const color = colores[localIndex % colores.length];
        
        // Crear SVG como data URL
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><circle cx="22" cy="22" r="22" fill="${color}"/><text x="50%" y="50%" text-anchor="middle" dy=".35em" fill="white" font-size="16" font-weight="bold" font-family="Arial">${iniciales.toUpperCase()}</text></svg>`;
        const base64 = btoa(svg);
        this.src = `data:image/svg+xml;base64,${base64}`;
      });
    });
  }, 100);
}





function generarEstrellas(rating) {
  const estrellaLlena = '★';
  const estrellaVacia = '☆';
  let estrellas = '';
  
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) {
      estrellas += `<span class="maiten_star_filled_k9">${estrellaLlena}</span>`;
    } else {
      estrellas += `<span class="maiten_star_empty_k9">${estrellaVacia}</span>`;
    }
  }
  
  return estrellas;
}

function siguientePagina() {
  const totalPages = Math.ceil(resenasData.length / 3);
  if (currentPage < totalPages - 1) {
    currentPage++;
    mostrarResenas();
  }
}

function anteriorPagina() {
  if (currentPage > 0) {
    currentPage--;
    mostrarResenas();
  }
}

function truncarTexto(texto, maxLength) {
  if (texto.length <= maxLength) return texto;
  return texto.substring(0, maxLength) + '...';
}

function getSubtitle(review) {
  if (review.rating === 5) return 'Cliente satisfecha';
  if (review.rating >= 4) return 'Cliente frecuente';
  return 'Cliente';
}

// Cargar reseñas al iniciar
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', cargarResenas);
} else {
  cargarResenas();
}