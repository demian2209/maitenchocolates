/* ============================================
   SISTEMA DE ANIMACIONES AL SCROLL
   Compatible con todas las opciones
   ============================================ */

// Configuración del observador
const observerOptions = {
  threshold: 0.15, // 15% del elemento visible
  rootMargin: '0px 0px -50px 0px' // Offset desde abajo
};

// Crear el observador
const animationObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Agregar clase 'visible' para activar animación
      entry.target.classList.add('visible');

      // Opcional: Dejar de observar después de animar (animación solo una vez)
      // animationObserver.unobserve(entry.target);
    } else {
      // Opcional: Remover clase cuando sale del viewport (animación repetible)
      // entry.target.classList.remove('visible');
    }
  });
}, observerOptions);

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {

  // Seleccionar TODOS los elementos con clases de animación
  const animatedElements = document.querySelectorAll(`
    .animate-on-scroll,
    .animate-slide-left,
    .animate-slide-right,
    .animate-scale,
    .animate-scale-down,
    .animate-scale-stagger,
    .animate-blur,
    .animate-blur-left,
    .animate-blur-right,
    .animate-blur-stagger
  `);

  // Observar cada elemento
  animatedElements.forEach(element => {
    animationObserver.observe(element);
  });

});

// Función opcional para animar elementos al cargar la página
function animateOnLoad() {
  const heroElements = document.querySelectorAll('.hero .animate-on-scroll');
  heroElements.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, index * 100);
  });
}

// Ejecutar animación del hero al cargar
window.addEventListener('load', animateOnLoad);


// Ocultar tooltip de WhatsApp después de 10 segundos
setTimeout(() => {
  const tooltip = document.getElementById('whatsappTooltip');
  if (tooltip) {
    tooltip.classList.add('hidden');
  }
}, 10000);