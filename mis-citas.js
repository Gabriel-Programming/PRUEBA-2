document.addEventListener('DOMContentLoaded', function() {
    // ===================================================================
    //  VERIFICACIÓN DE SESIÓN
    // ===================================================================
    
    const currentUser = JSON.parse(sessionStorage.getItem('riccorte_current_user'));
    
    // Si no hay sesión, redirigir a la página principal
    if (!currentUser || currentUser.role === 'admin') {
        window.location.href = 'index.html';
        return;
    }

    // Mostrar mensaje de bienvenida
    document.getElementById('welcome-message').textContent = `Bienvenido, ${currentUser.name}`;

    // ===================================================================
    //  ELEMENTOS DEL DOM
    // ===================================================================
    
    const citasGrid = document.getElementById('citas-grid');
    const noCitas = document.getElementById('no-citas');
    const editModal = document.getElementById('edit-modal');
    const closeEditModal = document.getElementById('close-edit-modal');
    const cancelEdit = document.getElementById('cancel-edit');
    const editForm = document.getElementById('edit-form');
    const notification = document.getElementById('notification');
    const logoutLink = document.getElementById('logout-link');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    // ===================================================================
    //  SERVICIOS DISPONIBLES
    // ===================================================================

    const serviciosHombre = [
        "Corte Fade & Textura ($20.000)",
        "Perfilado de Barba ($12.000)",
        "Corte Risado & Degradado ($28.000)"
    ];

    const serviciosMujer = [
        "Corte & Brushing ($30.000)",
        "Balayage y Ondas ($75.000)",
        "Hidratación Profunda ($25.000)"
    ];

    // ===================================================================
    //  FUNCIONES AUXILIARES
    // ===================================================================
    
    function showNotification(message, type = 'success') {
        notification.textContent = message;
        notification.className = `notification show ${type}`;
        setTimeout(() => {
            notification.className = 'notification';
        }, 4000);
    }

    // Formatear fecha para mostrar
    function formatearFecha(fecha) {
        const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(fecha + 'T00:00:00').toLocaleDateString('es-CL', opciones);
    }

    // Actualizar servicios según el tipo seleccionado
    function actualizarServicios() {
        const genderSelect = document.getElementById('edit-gender');
        const serviceSelect = document.getElementById('edit-servicio');
        const selectedGender = genderSelect.value;
        
        // Limpiar opciones actuales
        serviceSelect.innerHTML = '<option value="">Selecciona un servicio</option>';
        
        if (selectedGender === 'hombre') {
            serviciosHombre.forEach(servicio => {
                const option = document.createElement('option');
                option.value = servicio;
                option.textContent = servicio;
                serviceSelect.appendChild(option);
            });
        } else if (selectedGender === 'mujer') {
            serviciosMujer.forEach(servicio => {
                const option = document.createElement('option');
                option.value = servicio;
                option.textContent = servicio;
                serviceSelect.appendChild(option);
            });
        }
    }

    // ===================================================================
    //  VALIDACIÓN DE HORARIOS
    // ===================================================================
    
    function setMinDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('edit-fecha').setAttribute('min', today);
    }

    function validarHorario() {
        const fechaInput = document.getElementById('edit-fecha');
        const horaInput = document.getElementById('edit-hora');
        const errorMsg = document.getElementById('edit-hora-error');
        
        if (!fechaInput.value || !horaInput.value) return true;
        
        const fecha = new Date(fechaInput.value + 'T00:00:00');
        const diaSemana = fecha.getDay();
        const hora = horaInput.value;
        
        // Domingo (cerrado)
        if (diaSemana === 0) {
            errorMsg.textContent = 'Los domingos estamos cerrados.';
            errorMsg.style.display = 'block';
            horaInput.setCustomValidity('Los domingos estamos cerrados.');
            return false;
        }
        
        // Sábado (09:00 - 14:00)
        if (diaSemana === 6) {
            if (hora < '09:00' || hora > '14:00') {
                errorMsg.textContent = 'Sábados: horario de 09:00 a 14:00';
                errorMsg.style.display = 'block';
                horaInput.setCustomValidity('Horario no válido para sábados');
                return false;
            }
        }
        
        // Lunes a Viernes (09:00 - 19:30)
        if (diaSemana >= 1 && diaSemana <= 5) {
            if (hora < '09:00' || hora > '19:30') {
                errorMsg.textContent = 'Lunes a Viernes: horario de 09:00 a 19:30';
                errorMsg.style.display = 'block';
                horaInput.setCustomValidity('Horario no válido para días de semana');
                return false;
            }
        }
        
        // Si todo está bien
        errorMsg.style.display = 'none';
        horaInput.setCustomValidity('');
        return true;
    }

    // ===================================================================
    //  CARGAR Y MOSTRAR CITAS DEL USUARIO
    // ===================================================================
    
    function cargarCitas() {
        const todasLasCitas = JSON.parse(localStorage.getItem('riccorte_citas')) || [];
        
        // Filtrar solo las citas del usuario actual
        const citasUsuario = todasLasCitas.filter(cita => cita.email === currentUser.email);
        
        if (citasUsuario.length === 0) {
            noCitas.style.display = 'block';
            citasGrid.classList.remove('active');
            return;
        }
        
        noCitas.style.display = 'none';
        citasGrid.classList.add('active');
        citasGrid.innerHTML = '';
        
        // Ordenar por fecha más cercana
        citasUsuario.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
        
        citasUsuario.forEach(cita => {
            const citaCard = crearTarjetaCita(cita);
            citasGrid.appendChild(citaCard);
        });
    }

    function crearTarjetaCita(cita) {
        const card = document.createElement('div');
        card.className = 'cita-card';
        
        // Determinar si la cita ya pasó
        const fechaCita = new Date(cita.fecha + 'T' + cita.hora);
        const ahora = new Date();
        const estado = fechaCita > ahora ? 'pendiente' : 'confirmada';
        const estadoTexto = fechaCita > ahora ? 'Próxima' : 'Realizada';
        
        card.innerHTML = `
            <div class="cita-header">
                <div class="cita-info">
                    <h3 class="cita-servicio">${cita.servicio}</h3>
                </div>
                <span class="cita-status ${estado}">${estadoTexto}</span>
            </div>
            
            <div class="cita-details">
                <div class="cita-detail-item">
                    <svg viewBox="0 0 24 24">
                        <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
                    </svg>
                    <span><strong>Fecha:</strong> ${formatearFecha(cita.fecha)}</span>
                </div>
                
                <div class="cita-detail-item">
                    <svg viewBox="0 0 24 24">
                        <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                    </svg>
                    <span><strong>Hora:</strong> ${cita.hora} hrs</span>
                </div>
                
                <div class="cita-detail-item">
                    <svg viewBox="0 0 24 24">
                        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                    </svg>
                    <span><strong>Email:</strong> ${cita.email}</span>
                </div>
                
                <div class="cita-detail-item">
                    <svg viewBox="0 0 24 24">
                        <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                    </svg>
                    <span><strong>Teléfono:</strong> ${cita.telefono}</span>
                </div>
            </div>
            
            <div class="cita-actions">
                <button class="btn-edit" onclick="editarCita(${cita.id})">
                    Editar Cita
                </button>
                <button class="btn-delete" onclick="eliminarCita(${cita.id})">
                    Eliminar
                </button>
            </div>
        `;
        
        return card;
    }

    // ===================================================================
    //  EDITAR CITA
    // ===================================================================
    
    window.editarCita = function(id) {
        const todasLasCitas = JSON.parse(localStorage.getItem('riccorte_citas')) || [];
        const cita = todasLasCitas.find(c => c.id === id);
        
        if (!cita) {
            showNotification('Cita no encontrada', 'error');
            return;
        }
        
        // Verificar que la cita pertenece al usuario actual
        if (cita.email !== currentUser.email) {
            showNotification('No tienes permiso para editar esta cita', 'error');
            return;
        }
        
        // Extraer género y servicio del formato "Género - Servicio"
        let genero = '';
        let servicio = '';
        if (cita.servicio.includes(' - ')) {
            const partes = cita.servicio.split(' - ');
            genero = partes[0].toLowerCase();
            servicio = partes[1];
        } else {
            // Si no tiene el formato esperado, usar valores por defecto
            servicio = cita.servicio;
        }

        // Llenar el formulario
        document.getElementById('edit-cita-id').value = cita.id;
        document.getElementById('edit-telefono').value = cita.telefono;
        document.getElementById('edit-gender').value = genero;

        // Actualizar servicios disponibles según el género
        actualizarServicios();

        // Esperar un momento para que se carguen los servicios y luego seleccionar el actual
        setTimeout(() => {
            document.getElementById('edit-servicio').value = servicio;
        }, 50);

        document.getElementById('edit-fecha').value = cita.fecha;
        document.getElementById('edit-hora').value = cita.hora;
        
        // Configurar fecha mínima y validar
        setMinDate();
        validarHorario();
        
        // Mostrar modal
        editModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    // ===================================================================
    //  ELIMINAR CITA
    // ===================================================================
    
    window.eliminarCita = function(id) {
        if (!confirm('¿Estás seguro de que deseas eliminar esta cita?')) {
            return;
        }
        
        const todasLasCitas = JSON.parse(localStorage.getItem('riccorte_citas')) || [];
        const cita = todasLasCitas.find(c => c.id === id);
        
        // Verificar que la cita pertenece al usuario actual
        if (cita && cita.email !== currentUser.email) {
            showNotification('No tienes permiso para eliminar esta cita', 'error');
            return;
        }
        
        const citasActualizadas = todasLasCitas.filter(c => c.id !== id);
        localStorage.setItem('riccorte_citas', JSON.stringify(citasActualizadas));
        
        showNotification('Cita eliminada correctamente', 'success');
        cargarCitas();
    };

    // ===================================================================
    //  GUARDAR CAMBIOS DE EDICIÓN
    // ===================================================================
    
    editForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validar horario antes de guardar
        if (!validarHorario()) {
            showNotification('Por favor, selecciona un horario válido', 'error');
            return;
        }
        
        const id = parseInt(document.getElementById('edit-cita-id').value);
        const todasLasCitas = JSON.parse(localStorage.getItem('riccorte_citas')) || [];
        const index = todasLasCitas.findIndex(c => c.id === id);
        
        if (index === -1) {
            showNotification('Cita no encontrada', 'error');
            return;
        }
        
        // Obtener valores del formulario
        const genero = document.getElementById('edit-gender').value;
        const servicio = document.getElementById('edit-servicio').value;
        const servicioCompleto = genero === 'hombre' 
            ? `Hombre - ${servicio}` 
            : `Mujer - ${servicio}`;

        // Actualizar la cita
        todasLasCitas[index] = {
            ...todasLasCitas[index],
            telefono: document.getElementById('edit-telefono').value,
            servicio: servicioCompleto,
            fecha: document.getElementById('edit-fecha').value,
            hora: document.getElementById('edit-hora').value
        };
        
        localStorage.setItem('riccorte_citas', JSON.stringify(todasLasCitas));
        
        // Cerrar modal y recargar citas
        editModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        cargarCitas();
        
        showNotification('Cita actualizada correctamente', 'success');
    });

    // ===================================================================
    //  VALIDACIÓN EN TIEMPO REAL
    // ===================================================================
    
    document.getElementById('edit-telefono').addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '');
    });
    
    document.getElementById('edit-fecha').addEventListener('change', validarHorario);
    document.getElementById('edit-hora').addEventListener('input', validarHorario);

    // Listener para actualizar servicios cuando cambia el género
    document.getElementById('edit-gender').addEventListener('change', actualizarServicios);

    // ===================================================================
    //  CERRAR MODAL
    // ===================================================================
    
    closeEditModal.addEventListener('click', function() {
        editModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
    
    cancelEdit.addEventListener('click', function() {
        editModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === editModal) {
            editModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    // ===================================================================
    //  CERRAR SESIÓN
    // ===================================================================
    
    logoutLink.addEventListener('click', function(e) {
        e.preventDefault();
        if (confirm('¿Deseas cerrar sesión?')) {
            sessionStorage.removeItem('riccorte_current_user');
            showNotification('Sesión cerrada correctamente', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    });

    // ===================================================================
    //  MENÚ HAMBURGUESA
    // ===================================================================
    
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // ===================================================================
    //  INICIALIZACIÓN
    // ===================================================================
    
    cargarCitas();
});
