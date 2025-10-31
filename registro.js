document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('register-form');
    const passwordInput = document.getElementById('register-password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const passwordError = document.getElementById('password-error');
    const notification = document.getElementById('notification');

    function showNotification(message, type = "success", duration = 5000) {
        notification.textContent = message;
        notification.className = `notification show ${type === 'error' ? 'error' : 'success'}`;
        setTimeout(() => {
            notification.className = 'notification';
        }, duration);
    }

    const validatePasswords = () => {
        if (passwordInput.value !== confirmPasswordInput.value) {
            passwordError.textContent = 'Las contraseñas no coinciden.';
            passwordError.style.display = 'block';
            confirmPasswordInput.setCustomValidity('Las contraseñas no coinciden.');
            return false;
        } else {
            passwordError.style.display = 'none';
            confirmPasswordInput.setCustomValidity('');
            return true;
        }
    };

    passwordInput.addEventListener('input', validatePasswords);
    confirmPasswordInput.addEventListener('input', validatePasswords);

    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();

        if (!validatePasswords()) {
            showNotification('Por favor, asegúrate de que las contraseñas coincidan.', 'error');
            return;
        }

        if (registerForm.checkValidity()) {
            const name = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const password = document.getElementById('register-password').value;

            // --- Lógica de guardado en localStorage ---
            const users = JSON.parse(localStorage.getItem('riccorte_users')) || [];
            
            // Verificar si el correo ya existe
            if (users.some(user => user.email === email)) {
                showNotification('Este correo electrónico ya está registrado.', 'error');
                return;
            }

            // Agregar nuevo usuario
            users.push({ name, email, password });
            localStorage.setItem('riccorte_users', JSON.stringify(users));
            // --- Fin de la lógica de guardado ---

            showNotification(`¡Gracias por registrarte, ${name}! Ahora puedes iniciar sesión.`);

            registerForm.reset();

            setTimeout(() => {
                window.location.href = 'index.html'; // Cierra la pestaña de registro
                // El usuario puede ahora ir a la pestaña principal e iniciar sesión.
            }, 3000);
        } else {
            showNotification('Por favor, completa todos los campos correctamente.', 'error');
        }
    });
});
