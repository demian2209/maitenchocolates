const hamburger = document.querySelector('.hamburger');
const closeBtn = document.querySelector('.close-menu');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-link');

// Abrir / cerrar con hamburguesa
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('active');
});

// Cerrar con la X
closeBtn.addEventListener('click', () => {
  mobileMenu.classList.remove('active');
});

// Cerrar al clickear un link
mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('active');
  });
});