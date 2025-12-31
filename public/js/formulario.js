// Funciones para la alerta personalizada
const alertOverlay = document.getElementById('alertOverlay');
const alertIcon = document.getElementById('alertIcon');
const alertTitle = document.getElementById('alertTitle');
const alertMessage = document.getElementById('alertMessage');

function showAlert(type, title, message) {
  alertIcon.className = 'alert-icon ' + type;
  alertTitle.textContent = title;
  alertMessage.textContent = message;
  alertOverlay.classList.add('show');
}

function closeAlert() {
  alertOverlay.classList.remove('show');
}

// Cerrar al hacer clic fuera de la alerta
alertOverlay.addEventListener('click', (e) => {
  if (e.target === alertOverlay) {
    closeAlert();
  }
});

// Formulario de contacto
const form = document.getElementById('contactoForm');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    nombre: form.nombre.value.trim(),
    email: form.email.value.trim(),
    mensaje: form.mensaje.value.trim()
  };

  if (!data.nombre || !data.email || !data.mensaje) {
    showAlert('error', 'Campos incompletos', 'Por favor completa todos los campos');
    return;
  }

  // Deshabilitar botón mientras se envía
  const boton = form.querySelector('button[type="submit"]');
  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Enviando...';

  try {
    const res = await fetch('/api/contacto', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    const resultado = await res.json();

    if (!res.ok) {
      throw new Error(resultado.mensaje || 'Error al enviar');
    }

    showAlert('success', '¡Mensaje enviado!', 'Gracias por contactarnos. Te responderemos pronto.');
    form.reset();
    
    // Resetear contador de caracteres
    const contador = document.querySelector('.contacto_maiten_contador');
    if (contador) {
      contador.textContent = '0/500 caracteres';
    }

  } catch (err) {
    console.error('Error:', err);
    showAlert('error', 'Error al enviar', err.message || 'Hubo un problema. Por favor intenta de nuevo.');
  } finally {
    // Rehabilitar botón
    boton.disabled = false;
    boton.textContent = textoOriginal;
  }
});

// Contador de caracteres para el textarea
const textarea = document.getElementById('mensaje');
const contador = document.querySelector('.contacto_maiten_contador');

if (textarea && contador) {
  textarea.addEventListener('input', () => {
    const longitud = textarea.value.length;
    contador.textContent = `${longitud}/500 caracteres`;
  });
}