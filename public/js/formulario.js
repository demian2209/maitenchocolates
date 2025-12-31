const form = document.getElementById('contactoForm');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    nombre: form.nombre.value.trim(),
    email: form.email.value.trim(),
    mensaje: form.mensaje.value.trim()
  };

  if (!data.nombre || !data.email || !data.mensaje) {
    alert('Completa todos los campos');
    return;
  }

  // Deshabilitar botón mientras se envía
  const boton = form.querySelector('button[type="submit"]');
  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Enviando...';

  try {
    const res = await fetch('/api/contacto', {  // ✅ CAMBIO AQUÍ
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

    alert('✅ ' + resultado.mensaje);
    form.reset();
    
    // Resetear contador de caracteres
    const contador = document.querySelector('.contacto_maiten_contador');
    if (contador) {
      contador.textContent = '0/500 caracteres';
    }

  } catch (err) {
    console.error('Error:', err);
    alert('❌ Error al enviar el mensaje: ' + err.message);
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