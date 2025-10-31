// ===================================================================
//  VERIFICACIÓN DE ACCESO
// ===================================================================
const currentUser = JSON.parse(sessionStorage.getItem('riccorte_current_user'));

if (!currentUser || currentUser.role !== 'admin') {
    alert('Acceso denegado. Solo administradores pueden acceder a esta página.');
    window.location.href = 'index.html';
}

document.getElementById('admin-name').textContent = currentUser.name;

// ===================================================================
//  GESTIÓN DE DATOS
// ===================================================================
let productos = JSON.parse(localStorage.getItem('riccorte_productos')) || [];
let citas = JSON.parse(localStorage.getItem('riccorte_citas')) || [];
let feedbacks = JSON.parse(localStorage.getItem('riccorte_feedbacks')) || [];

function saveData() {
    localStorage.setItem('riccorte_productos', JSON.stringify(productos));
    localStorage.setItem('riccorte_citas', JSON.stringify(citas));
    localStorage.setItem('riccorte_feedbacks', JSON.stringify(feedbacks));
    updateStats();
}

// --- AÑADE ESTO ---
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
// --- FIN DE AÑADIR ---

// ... (listas de serviciosHombre y serviciosMujer) ...

// --- AÑADE ESTAS FUNCIONES ---

// Actualiza el dropdown de servicios específicos
function actualizarServiciosAdmin() {
    const genderSelect = document.getElementById('cita-gender');
    const serviceSelect = document.getElementById('cita-servicio-especifico');
    const selectedGender = genderSelect.value;
    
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

// Establece la fecha mínima para agendar
function setMinDateAdmin() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('cita-fecha').setAttribute('min', today);
}

// Valida el horario (Sábados, Domingos, Semana)
function validarHorarioAdmin() {
    const fechaInput = document.getElementById('cita-fecha');
    const horaInput = document.getElementById('cita-hora');
    const errorMsg = document.getElementById('hora-error-admin');
    
    if (!fechaInput.value || !horaInput.value) return true;
    
    const fecha = new Date(fechaInput.value + 'T00:00:00');
    const diaSemana = fecha.getDay(); // 0 = Domingo, 6 = Sábado
    const hora = horaInput.value;
    
    if (diaSemana === 0) {
        errorMsg.textContent = 'Los domingos estamos cerrados.';
        errorMsg.style.display = 'block';
        horaInput.setCustomValidity('Los domingos estamos cerrados.');
        return false;
    }
    
    if (diaSemana === 6) { // Sábado
        if (hora < '09:00' || hora > '14:00') {
            errorMsg.textContent = 'Sábados: horario de 09:00 a 14:00';
            errorMsg.style.display = 'block';
            horaInput.setCustomValidity('Horario no válido para sábados');
            return false;
        }
    }
    else if (diaSemana >= 1 && diaSemana <= 5) { // Lunes a Viernes
        if (hora < '09:00' || hora > '19:30') {
            errorMsg.textContent = 'Lunes a Viernes: horario de 09:00 a 19:30';
            errorMsg.style.display = 'block';
            horaInput.setCustomValidity('Horario no válido para días de semana');
            return false;
        }
    }
    
    errorMsg.style.display = 'none';
    horaInput.setCustomValidity('');
    return true;
}
// --- FIN DE AÑADIR FUNCIONES ---

// ===================================================================
//  NOTIFICACIONES
// ===================================================================
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    const icon = type === 'success' 
        ? '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
    
    notification.innerHTML = icon + `<span>${message}</span>`;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ===================================================================
//  NAVEGACIÓN
// ===================================================================
const menuLinks = document.querySelectorAll('.menu-link');
const sections = document.querySelectorAll('.section');

menuLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetSection = link.getAttribute('data-section');
        
        // Remover active de todos
        menuLinks.forEach(l => l.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        
        // Activar el seleccionado
        link.classList.add('active');
        document.getElementById(targetSection).classList.add('active');
    });
});

// ===================================================================
//  LOGOUT
// ===================================================================
document.getElementById('logout-btn').addEventListener('click', () => {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        sessionStorage.removeItem('riccorte_current_user');
        window.location.href = 'index.html';
    }
});

// ===================================================================
//  ACTUALIZAR ESTADÍSTICAS
// ===================================================================
function updateStats() {
    document.getElementById('total-productos').textContent = productos.length;
    document.getElementById('total-citas').textContent = citas.length;
    document.getElementById('total-feedback').textContent = feedbacks.length;
    
    const avgRating = feedbacks.length > 0
        ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
        : '0.0';
    document.getElementById('promedio-rating').textContent = avgRating;
}

// ===================================================================
//  PRODUCTOS - RENDERIZAR
// ===================================================================
function renderProductos(filteredProducts = null) {
    const grid = document.getElementById('productos-grid');
    const productsToRender = filteredProducts || productos;
    
    if (productsToRender.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24"><path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z"/></svg>
                <h3>No hay productos registrados</h3>
                <p>Comienza agregando tu primer producto al inventario</p>
                <button class="btn btn-primary" onclick="openAddModal()">
                    <svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                    Agregar Primer Producto
                </button>
            </div>
        `;
        return;
    }

    grid.innerHTML = productsToRender.map(p => {
        const stockPercentage = Math.min((p.stock / 50) * 100, 100);
        let stockClass = 'high';
        let estadoBadge = '<span class="badge badge-success">Disponible</span>';
        
        if (p.stock === 0) {
            stockClass = 'low';
            estadoBadge = '<span class="badge badge-danger">Agotado</span>';
        } else if (p.stock <= 10) {
            stockClass = 'medium';
            estadoBadge = '<span class="badge badge-warning">Poco Stock</span>';
        }

        return `
            <div class="producto-card">
                <div class="producto-header">
                    <div class="producto-icon">
                        <svg viewBox="0 0 24 24"><path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z"/></svg>
                    </div>
                    <div class="producto-nombre">${p.nombre}</div>
                    <div class="producto-categoria">${p.categoria}</div>
                </div>
                
                <div class="producto-body">
                    <div class="producto-info">
                        <div class="info-row">
                            <span class="info-label">Precio:</span>
                            <span class="info-value producto-precio">${p.precio.toLocaleString('es-CL')}</span>
                        </div>
                        
                        <div class="info-row">
                            <span class="info-label">Estado:</span>
                            ${estadoBadge}
                        </div>
                        
                        <div class="info-row">
                            <span class="info-label">Stock:</span>
                            <div class="producto-stock">
                                <div class="stock-bar">
                                    <div class="stock-fill ${stockClass}" style="width: ${stockPercentage}%"></div>
                                </div>
                                <span class="stock-number">${p.stock}</span>
                            </div>
                        </div>
                    </div>
                    
                    ${p.descripcion ? `<div class="producto-descripcion">${p.descripcion}</div>` : ''}
                    
                    <div class="producto-actions">
                        <button class="btn btn-warning btn-sm" onclick="editProducto(${p.id})">
                            <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                            Editar
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProducto(${p.id})">
                            <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                            Eliminar
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ===================================================================
//  PRODUCTOS - FILTROS Y BÚSQUEDA
// ===================================================================
function applyFilters() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const categoriaFilter = document.getElementById('categoria-filter').value;
    const stockFilter = document.getElementById('stock-filter').value;

    let filtered = productos.filter(p => {
        const matchesSearch = p.nombre.toLowerCase().includes(searchTerm) || 
                             p.categoria.toLowerCase().includes(searchTerm) ||
                             (p.descripcion && p.descripcion.toLowerCase().includes(searchTerm));
        
        const matchesCategoria = !categoriaFilter || p.categoria === categoriaFilter;
        
        let matchesStock = true;
        if (stockFilter === 'disponible') {
            matchesStock = p.stock > 10;
        } else if (stockFilter === 'bajo') {
            matchesStock = p.stock > 0 && p.stock <= 10;
        } else if (stockFilter === 'agotado') {
            matchesStock = p.stock === 0;
        }

        return matchesSearch && matchesCategoria && matchesStock;
    });

    renderProductos(filtered);
}

document.getElementById('search-input').addEventListener('input', applyFilters);
document.getElementById('categoria-filter').addEventListener('change', applyFilters);
document.getElementById('stock-filter').addEventListener('change', applyFilters);

// ===================================================================
//  PRODUCTOS - MODAL
// ===================================================================
function openAddModal() {
    document.getElementById('producto-modal-title').innerHTML = `
        <svg viewBox="0 0 24 24"><path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z"/></svg>
        Agregar Producto
    `;
    document.getElementById('producto-form').reset();
    document.getElementById('producto-id').value = '';
    document.getElementById('producto-modal').classList.add('active');
}

document.getElementById('add-producto-btn').addEventListener('click', openAddModal);

document.getElementById('close-producto-modal').addEventListener('click', () => {
    document.getElementById('producto-modal').classList.remove('active');
});

document.getElementById('cancel-producto').addEventListener('click', () => {
    document.getElementById('producto-modal').classList.remove('active');
});

// ===================================================================
//  PRODUCTOS - CRUD
// ===================================================================
document.getElementById('producto-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    // --- INICIO DE VALIDACIÓN MANUAL ---
    const precioInput = document.getElementById('producto-precio');
    const precio = parseFloat(precioInput.value);

    if (isNaN(precio) || precio <= 0) {
        showNotification('El precio debe ser un número positivo mayor que cero.', 'error');
        precioInput.focus(); // Opcional: enfoca el campo con error
        return; // Detiene la ejecución si el precio no es válido
    }
    // --- FIN DE VALIDACIÓN MANUAL ---

    const id = document.getElementById('producto-id').value;
    const producto = {
        id: id ? parseInt(id) : Date.now(),
        nombre: document.getElementById('producto-nombre').value,
        categoria: document.getElementById('producto-categoria').value,
        precio: parseFloat(document.getElementById('producto-precio').value),
        stock: parseInt(document.getElementById('producto-stock').value),
        descripcion: document.getElementById('producto-descripcion').value,
        createdAt: id ? productos.find(p => p.id === parseInt(id)).createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (id) {
        const index = productos.findIndex(p => p.id === parseInt(id));
        productos[index] = producto;
        showNotification(`Producto "${producto.nombre}" actualizado correctamente`, 'success');
    } else {
        productos.push(producto);
        showNotification(`Producto "${producto.nombre}" agregado correctamente`, 'success');
    }

    saveData();
    renderProductos();
    applyFilters();
    document.getElementById('producto-modal').classList.remove('active');
});

function editProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    document.getElementById('producto-modal-title').innerHTML = `
        <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
        Editar Producto
    `;
    document.getElementById('producto-id').value = producto.id;
    document.getElementById('producto-nombre').value = producto.nombre;
    document.getElementById('producto-categoria').value = producto.categoria;
    document.getElementById('producto-precio').value = producto.precio;
    document.getElementById('producto-stock').value = producto.stock;
    document.getElementById('producto-descripcion').value = producto.descripcion || '';
    document.getElementById('producto-modal').classList.add('active');
}

function deleteProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    if (confirm(`¿Estás seguro de eliminar el producto "${producto.nombre}"?\n\nEsta acción no se puede deshacer.`)) {
        productos = productos.filter(p => p.id !== id);
        saveData();
        renderProductos();
        applyFilters();
        showNotification(`Producto "${producto.nombre}" eliminado correctamente`, 'success');
    }
}

// ===================================================================
//  CITAS - RENDERIZAR
// ===================================================================
function renderCitas() {
    const tbody = document.getElementById('citas-tbody');
    
    if (citas.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        <svg viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>
                        <h3>No hay citas agendadas</h3>
                        <p>Las citas aparecerán aquí cuando los clientes hagan reservas</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = citas.map(c => `
        <tr>
            <td>${c.nombre}</td>
            <td>${c.email}</td>
            <td>${c.telefono || 'No especificado'}</td>
            <td>${c.servicio}</td>
            <td>${c.fecha}</td>
            <td>${c.hora}</td>
            <td>
                <div class="actions">
                    <button class="btn btn-warning btn-sm" onclick="editCita(${c.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteCita(${c.id})">Eliminar</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ===================================================================
//  CITAS - CRUD
// ===================================================================
document.getElementById('close-cita-modal').addEventListener('click', () => {
    document.getElementById('cita-modal').classList.remove('active');
});

document.getElementById('cancel-cita').addEventListener('click', () => {
    document.getElementById('cita-modal').classList.remove('active');
});

document.getElementById('cita-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    // --- VALIDACIÓN DE HORARIO Y TELÉFONO ---
    if (!validarHorarioAdmin()) {
        showNotification('Por favor, selecciona un horario válido', 'error');
        return;
    }

    const telefonoInput = document.getElementById('cita-telefono');
    if (!/^[0-9]+$/.test(telefonoInput.value)) { // Valida 0-n números
         showNotification('El teléfono solo debe contener números.', 'error');
         telefonoInput.focus();
         return;
    }
    // --- FIN VALIDACIONES ---

    const id = parseInt(document.getElementById('cita-id').value);
    const index = citas.findIndex(c => c.id === id);
    
    if (index !== -1) {

        // --- LÓGICA DE GUARDADO DE SERVICIO ---
        const genero = document.getElementById('cita-gender').value;
        const servicio = document.getElementById('cita-servicio-especifico').value;
        // Guardamos en formato "Hombre - ..." o "Mujer - ..." para consistencia
        const servicioCompleto = `${genero.charAt(0).toUpperCase() + genero.slice(1)} - ${servicio}`;
        // --- FIN LÓGICA DE GUARDADO ---

        citas[index] = {
            ...citas[index],
            nombre: document.getElementById('cita-nombre').value,
            email: document.getElementById('cita-email').value,
            telefono: telefonoInput.value,
            servicio: servicioCompleto, // <-- Valor modificado
            fecha: document.getElementById('cita-fecha').value,
            hora: document.getElementById('cita-hora').value
        };

        saveData();
        renderCitas();
        document.getElementById('cita-modal').classList.remove('active');
        showNotification('Cita actualizada correctamente');
    }
});

// --- AÑADE ESTOS LISTENERS ---
document.getElementById('cita-gender').addEventListener('change', actualizarServiciosAdmin);
document.getElementById('cita-fecha').addEventListener('change', validarHorarioAdmin);
document.getElementById('cita-hora').addEventListener('input', validarHorarioAdmin);
// --- FIN DE AÑADIR LISTENERS ---

function editCita(id) {
    const cita = citas.find(c => c.id === id);
    if (!cita) return;

    document.getElementById('cita-id').value = cita.id;
    document.getElementById('cita-nombre').value = cita.nombre;
    document.getElementById('cita-email').value = cita.email;
    document.getElementById('cita-telefono').value = cita.telefono;
    
    // --- LÓGICA DE SERVICIO MODIFICADA ---
    let genero = '';
    let servicio = '';

    // Caso 1: Cita guardada con formato "Hombre - Servicio..."
    if (cita.servicio.includes(' - ')) {
        const partes = cita.servicio.split(' - ');
        genero = partes[0].toLowerCase();
        servicio = partes[1];
    } 
    // Caso 2: Cita guardada solo con "Servicio..."
    else {
        servicio = cita.servicio;
        // Inferir género
        if (serviciosHombre.includes(servicio)) {
            genero = 'hombre';
        } else if (serviciosMujer.includes(servicio)) {
            genero = 'mujer';
        }
    }
    
    // Llenar formulario
    document.getElementById('cita-gender').value = genero;
    actualizarServiciosAdmin(); // Cargar lista de servicios
    document.getElementById('cita-servicio-especifico').value = servicio; // Seleccionar servicio
    // --- FIN DE LÓGICA DE SERVICIO ---

    document.getElementById('cita-fecha').value = cita.fecha;
    document.getElementById('cita-hora').value = cita.hora;
    document.getElementById('cita-modal').classList.add('active');
    
    // Llamar a las funciones de validación que creamos
    setMinDateAdmin();
    validarHorarioAdmin();
}

function deleteCita(id) {
    if (confirm('¿Estás seguro de eliminar esta cita?')) {
        citas = citas.filter(c => c.id !== id);
        saveData();
        renderCitas();
        showNotification('Cita eliminada correctamente');
    }
}

// ===================================================================
//  FEEDBACK - RENDERIZAR
// ===================================================================
function renderFeedback() {
    const tbody = document.getElementById('feedback-tbody');
    
    if (feedbacks.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">
                    <div class="empty-state">
                        <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/></svg>
                        <h3>No hay feedback registrado</h3>
                        <p>El feedback de los clientes aparecerá aquí</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = feedbacks.map(f => {
        const stars = '★'.repeat(f.rating) + '☆'.repeat(5 - f.rating);
        const comentarioCorto = f.comentario.length > 50 
            ? f.comentario.substring(0, 50) + '...' 
            : f.comentario;
        
        return `
            <tr>
                <td>${f.cliente}</td>
                <td><span class="rating-stars small">${stars}</span></td>
                <td>${comentarioCorto}</td>
                <td>${new Date(f.fecha).toLocaleDateString('es-CL')}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-primary btn-sm" onclick="viewFeedback(${f.id})">Ver Detalle</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteFeedback(${f.id})">Eliminar</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// ===================================================================
//  FEEDBACK - CRUD
// ===================================================================
function viewFeedback(id) {
    const feedback = feedbacks.find(f => f.id === id);
    if (!feedback) return;

    const stars = '★'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating);
    
    document.getElementById('feedback-detail').innerHTML = `
        <div class="feedback-detail-row">
            <h4>Cliente</h4>
            <p>${feedback.cliente}</p>
        </div>
        <div class="feedback-detail-row">
            <h4>Email</h4>
            <p>${feedback.email || 'No proporcionado'}</p>
        </div>
        <div class="feedback-detail-row">
            <h4>Calificación</h4>
            <p><span class="rating-stars">${stars}</span> (${feedback.rating}/5)</p>
        </div>
        <div class="feedback-detail-row">
            <h4>Comentario</h4>
            <div class="feedback-comment">
                <p>${feedback.comentario}</p>
            </div>
        </div>
        <div class="feedback-detail-row">
            <h4>Fecha</h4>
            <p>${new Date(feedback.fecha).toLocaleString('es-CL')}</p>
        </div>
    `;
    
    document.getElementById('feedback-modal').classList.add('active');
}

document.getElementById('close-feedback-modal').addEventListener('click', () => {
    document.getElementById('feedback-modal').classList.remove('active');
});

function deleteFeedback(id) {
    if (confirm('¿Estás seguro de eliminar este feedback?')) {
        feedbacks = feedbacks.filter(f => f.id !== id);
        saveData();
        renderFeedback();
        showNotification('Feedback eliminado correctamente');
    }
}

// ===================================================================
//  CERRAR MODALES AL HACER CLIC FUERA
// ===================================================================
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// ===================================================================
//  INICIALIZACIÓN
// ===================================================================
updateStats();
renderProductos();
renderCitas();
renderFeedback();