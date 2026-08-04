const products = [
  /* Chocolates */
  { id: 1, name: "Barra de 60 g al 70% cacao", desc: "Tableta de degustación, intenso 70% cacao.", price: "$5.390", img: "imagenes/productos/barra-chocolate.webp", cat: "chocolates", width: 400, height: 400 },
  { id: 2, name: "Tabla Maitén Chocolates", desc: "7 variedades de chocolates de autor para compartir.", price: "$8.700", img: "imagenes/productos/tabla.webp", cat: "chocolates", width: 400, height: 400 },
  { id: 3, name: "Caja 9 trufas chocolate", desc: "Caja Maitén con 9 trufas.", price: "$12.490", img: "imagenes/productos/caja-chocolates.webp", cat: "chocolates", width: 400, height: 400 },

  /* Bebidas & Cervezas */
  { id: 4, name: "Chocolate caliente tradicional", desc: "Receta artesanal, espeso y reconfortante.", price: "$2.900", img: "imagenes/productos/cafe-blanco.webp", cat: "bebidas", width: 400, height: 400 },
  { id: 5, name: "Café de origen (espresso)", desc: "Café seleccionado por su origen, con notas destacadas.", price: "$1.900", img: "imagenes/productos/cafe-expresso.webp", cat: "bebidas", width: 400, height: 400 },
  { id: 6, name: "Cerveza artesanal rotativa", desc: "Selección local, rotativa según disponibilidad.", price: "$3.200", img: "imagenes/productos/cerveza-artesanal.webp", cat: "bebidas", width: 400, height: 400 },

  /* Repostería & Onces */
  { id: 7, name: "Marquise", desc: "Brownie con nueces, manjar artesanal y merengue.", price: "$4.490", img: "imagenes/productos/marquise.webp", cat: "reposteria", width: 400, height: 400 },
  { id: 8, name: "Brownie con Helado", desc: "Tibio brownie al 55% con nueces y helado artesanal.", price: "$5.290", img: "imagenes/productos/brownie-helado.webp", cat: "reposteria", width: 400, height: 400 },
  { id: 9, name: "Chanchito en su palta", desc: "Pan amasado con palta, chancho en piedra y emulsión a la pimienta.", price: "$7.500", img: "imagenes/productos/chanchito-palta.webp", cat: "reposteria", width: 400, height: 400 },

  /* Helados */
  { id: 10, name: "Helado 2 Sabores", desc: "Dos sabores premium en pote con mini cono.", price: "$3.600", img: "imagenes/productos/helado-2sabores.webp", cat: "helados", width: 400, height: 400 },
  { id: 11, name: "Helado 3 Sabores", desc: "Tres sabores artesanales en pote y cono.", price: "$3.900", img: "imagenes/productos/helado-3sabores.webp", cat: "helados", width: 400, height: 400 },
  { id: 12, name: "Helado con Churros", desc: "Helado acompañado de dos crujientes churros.", price: "$4.480", img: "imagenes/productos/helado-churros.webp", cat: "helados", width: 400, height: 400 },

  /* Waffles & Sándwiches */
  { id: 13, name: "Waffle Banana Toffee", desc: "Waffle con plátano caramelizado, toffee salado y helado.", price: "$6.990", img: "imagenes/productos/wafle.webp", cat: "waffles", width: 400, height: 400 },
  { id: 14, name: "Mechada Maitén", desc: "Pan Ciabatta o amasado con carne mechada y quesos.", price: "$7.690", img: "imagenes/productos/mechada-maiten.webp", cat: "waffles", width: 400, height: 400 },
  { id: 15, name: "Mechada Italiana", desc: "Pan amasado o Ciabatta con carne mechada, tomate y palta.", price: "$7.690", img: "imagenes/productos/mechada-italiana.webp", cat: "waffles", width: 400, height: 400 }
];

const grid = document.getElementById('products-grid');

function renderProducts(list) {
  if (!grid) return;
  grid.innerHTML = list.map(p => `
    <article class="product-card" data-cat="${p.cat}" data-id="${p.id}">
      <div class="card-image-wrapper">
        <img 
          src="${p.img}" 
          alt="${escapeHtml(p.name)}" 
          class="card-img"
          width="${p.width}"
          height="${p.height}"
          loading="lazy"
          decoding="async"
        >
      </div>
      <div class="card-content">
        <h3 class="product-name">${escapeHtml(p.name)}</h3>
        <p class="product-desc">${escapeHtml(p.desc)}</p>
        <div class="product-price">${escapeHtml(p.price)}</div>
      </div>
    </article>
  `).join('');
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/* Muestra u oculta cards según la clave de categoría */
function filterByCategory(catKey) {
  if (!grid) return;
  const cards = grid.querySelectorAll('.product-card');
  cards.forEach(card => {
    if (card.dataset.cat === catKey) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}

/* Inicializa los botones; al hacer click actualiza estado visual y filtra */
function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => {
        b.classList.remove('filter-btn--active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('filter-btn--active');
      btn.setAttribute('aria-pressed', 'true');

      const cat = btn.dataset.cat;
      filterByCategory(cat);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts(products);
  initFilters();

  // activar por defecto el primer botón (mostrar esa categoría)
  const firstBtn = document.querySelector('.filter-btn');
  if (firstBtn) firstBtn.click();
});