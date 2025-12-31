// Cargar proyectos desde el API (solo si el contenedor existe)
async function cargarProyectos() {
  const container = document.getElementById('lista-proyectos');
  if (!container) return; // Si no existe el contenedor, salir
  
  try {
    const response = await fetch('/api/datos');
    const data = await response.json();
    
    container.innerHTML = data.datos.map(proyecto => `
      <div class="proyecto-card">
        <h3>${proyecto.nombre}</h3>
        <p>${proyecto.descripcion}</p>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error al cargar proyectos:', error);
  }
}

// Manejar envío del formulario (solo si existe)
function inicializarFormulario() {
  const formulario = document.getElementById('formulario-contacto');
  if (!formulario) return; // Si no existe el formulario, salir
  
  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
      const response = await fetch('/api/contacto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      
      const result = await response.json();
      
      const respuesta = document.getElementById('respuesta');
      if (respuesta) {
        respuesta.textContent = result.mensaje;
        respuesta.className = 'exito';
        
        e.target.reset();
        
        setTimeout(() => {
          respuesta.textContent = '';
          respuesta.className = '';
        }, 3000);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  });
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    cargarProyectos();
    inicializarFormulario();
  });
} else {
  cargarProyectos();
  inicializarFormulario();
}







// Ocultar tooltip de WhatsApp después de 10 segundos
setTimeout(() => {
  const tooltip = document.getElementById('whatsappTooltip');
  if (tooltip) {
    tooltip.classList.add('hidden');
  }
}, 10000);

