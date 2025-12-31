   const form = document.getElementById('contactoForm');
    const alertOverlay = document.getElementById('alertOverlay');
    const alertIcon = document.getElementById('alertIcon');
    const alertTitle = document.getElementById('alertTitle');
    const alertMessage = document.getElementById('alertMessage');
    const submitBtn = document.getElementById('submitBtn');

    // Función para mostrar alerta personalizada
    function showAlert(type, title, message) {
      // Configurar el ícono
      alertIcon.className = 'alert-icon ' + type;
      
      // Configurar título y mensaje
      alertTitle.textContent = title;
      alertMessage.textContent = message;
      
      // Mostrar overlay
      alertOverlay.classList.add('show');
    }

    // Función para cerrar alerta
    function closeAlert() {
      alertOverlay.classList.remove('show');
    }

    // Cerrar al hacer clic fuera de la alerta
    alertOverlay.addEventListener('click', (e) => {
      if (e.target === alertOverlay) {
        closeAlert();
      }
    });

    // Manejar envío del formulario
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const data = {
        nombre: form.nombre.value.trim(),
        email: form.email.value.trim(),
        mensaje: form.mensaje.value.trim()
      };

      if (!data.nombre || !data.email || !data.mensaje) {
        showAlert('error', 'Error', 'Por favor completa todos los campos');
        return;
      }

      // Deshabilitar botón mientras se envía
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';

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

        // Mostrar alerta de éxito
        showAlert(
          'success',
          '¡Mensaje enviado!',
          'Gracias por contactarnos. Te responderemos pronto.'
        );
        
        form.reset();

      } catch (err) {
        console.error('Error:', err);
        showAlert(
          'error',
          'Error al enviar',
          err.message || 'Hubo un problema al enviar tu mensaje. Por favor intenta de nuevo.'
        );
      } finally {
        // Rehabilitar botón
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar mensaje';
      }
    });