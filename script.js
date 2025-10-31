document.addEventListener("DOMContentLoaded", function() {

    // ===================================================================
    //  SISTEMA DE AUTENTICACIÓN
    // ===================================================================
    
    // Verificar si hay sesión activa
    let currentUser = JSON.parse(sessionStorage.getItem('riccorte_current_user')) || null;
    
    // Actualizar interfaz según estado de sesión
    function updateLoginStatus() {
        const loginLink = document.getElementById('login-link');
        
        if (currentUser) {
            loginLink.textContent = `Hola, ${currentUser.name.split(' ')[0]}`;
            loginLink.style.cursor = 'default';
        } else {
            loginLink.textContent = 'Iniciar Sesión';
        }
    }
    
    updateLoginStatus();

    // ===================================================================
    //  DECLARACIÓN DE CONSTANTES
    // ===================================================================
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");
    const header = document.querySelector('.header');
    
    // --- Formulario de Agendar ---
    const genderSelect = document.getElementById("gender");
    const serviceSelect = document.getElementById("service");
    const bookingForm = document.getElementById("booking-form");
    const dateInput = document.getElementById("date");

    // --- Login Overlay ---
    const loginOverlay = document.getElementById('login-overlay');
    const loginLink = document.getElementById('login-link');
    const closeLoginBtn = document.getElementById('close-login');
    const loginForm = document.getElementById('login-form');

    // --- Portfolio Overlay ---
    const portfolioOverlay = document.getElementById('portfolio-overlay');
    const openPortfolioButtons = document.querySelectorAll('a[href="#galeria"], #galeria .cta-center a');
    const closePortfolioBtn = document.getElementById('close-portfolio');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    // --- Carrusel ---
    const track = document.querySelector('.slider-track');
    const slides = Array.from(track.children);
    const nextButton = document.getElementById('nextBtn');
    const prevButton = document.getElementById('prevBtn');

    // --- Animación de Scroll ---
    const hiddenElements = document.querySelectorAll('.hidden');

    // --- Lightbox ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxPrev = document.querySelector('.lightbox-prev');
    const lightboxNext = document.querySelector('.lightbox-next');
    let currentLightboxIndex;

    // ===================================================================
    //  GESTIÓN DE SESIÓN
    // ===================================================================
    
    // Verificar si hay una sesión activa al cargar la página
    function checkSession() {
        const currentUser = sessionStorage.getItem('riccorte_current_user');
        if (currentUser) {
            const userData = JSON.parse(currentUser);
            updateLoginButton(true, userData.name);
            
            // Si es admin, mostrar el menú de inventario
            if (userData.role === 'admin') {
                showAdminMenu();
            }
        }
    }

    // Mostrar menú de administrador
    function showAdminMenu() {
        const serviciosMenuItem = document.querySelector('.nav-item:has(a[href="#servicios"])');
        
        if (serviciosMenuItem) {
            // Verificar si ya existe el menú de inventario
            const existingInventario = document.getElementById('inventario-menu-item');
            if (existingInventario) return;
            
            // Crear el elemento de menú para Inventario
            const inventarioItem = document.createElement('li');
            inventarioItem.className = 'nav-item';
            inventarioItem.id = 'inventario-menu-item';
            
            const inventarioLink = document.createElement('a');
            inventarioLink.href = 'admin.html';
            inventarioLink.className = 'nav-link';
            inventarioLink.textContent = 'Inventario';
            
            inventarioItem.appendChild(inventarioLink);
            
            // Insertar después del menú "Nosotros"
            const nosotrosMenuItem = document.querySelector('.nav-item:has(a[href="#nosotros"])');
            if (nosotrosMenuItem && nosotrosMenuItem.nextElementSibling) {
                nosotrosMenuItem.parentNode.insertBefore(inventarioItem, nosotrosMenuItem.nextElementSibling);
            }
        }
    }

    // Ocultar menú de administrador
    function hideAdminMenu() {
        const inventarioItem = document.getElementById('inventario-menu-item');
        if (inventarioItem) {
            inventarioItem.remove();
        }
    }

    // Actualizar el botón de login/logout
    function updateLoginButton(isLoggedIn, userName = '') {
        const misCitasLink = document.getElementById('mis-citas-link');
    
        if (isLoggedIn) {
            loginLink.textContent = 'Cerrar Sesión';
            loginLink.title = `Sesión activa: ${userName}`;
            // Mostrar enlace "Mis Citas" solo para usuarios (no admin)
            const userData = JSON.parse(sessionStorage.getItem('riccorte_current_user'));
            if (misCitasLink && userData && userData.role !== 'admin') {
                misCitasLink.style.display = 'block';
            }
        } else {
            loginLink.textContent = 'Iniciar Sesión';
            loginLink.title = '';
            // Ocultar enlace "Mis Citas"
            if (misCitasLink) {
                misCitasLink.style.display = 'none';
            }
        }
    }

    // Cerrar sesión
    function logout() {
        sessionStorage.removeItem('riccorte_current_user');
        updateLoginButton(false);
        hideAdminMenu();
    
        // Ocultar enlace "Mis Citas"
        const misCitasLink = document.getElementById('mis-citas-link');
        if (misCitasLink) {
            misCitasLink.style.display = 'none';
        }
    
        showNotification('Has cerrado sesión correctamente.');
    }

    // Iniciar sesión
    function login(userData) {
        sessionStorage.setItem('riccorte_current_user', JSON.stringify(userData));
        updateLoginButton(true, userData.name);
        
        // Si es admin, mostrar menú de inventario
        if (userData.role === 'admin') {
            showAdminMenu();
        }
    }

    // ===================================================================
    //  DEFINICIÓN DE FUNCIONES
    // ===================================================================

    function showNotification(message, type = "success", duration = 5000) {
        const notification = document.getElementById("notification");
        notification.textContent = message;
        notification.className = `notification show ${type === 'error' ? 'error' : 'success'}`;
        setTimeout(() => {
            notification.className = 'notification';
        }, duration);
    }
    
    const openPortfolio = () => {
        portfolioOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closePortfolio = () => {
        portfolioOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    };

    const openLogin = () => {
        loginOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeLogin = () => {
        loginOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    };

    // --- Funciones del Lightbox ---
    const openLightbox = (index) => {
        const portfolioItems = getVisiblePortfolioItems();
        if (index < 0 || index >= portfolioItems.length) return;
        
        currentLightboxIndex = index;
        const imgSrc = portfolioItems[currentLightboxIndex].querySelector('img').src;
        lightboxImg.src = imgSrc;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        if (!portfolioOverlay.classList.contains('active')) {
            document.body.style.overflow = 'auto';
        }
    };

    const showNextImage = () => {
        const portfolioItems = getVisiblePortfolioItems();
        const newIndex = (currentLightboxIndex + 1) % portfolioItems.length;
        openLightbox(newIndex);
    };

    const showPrevImage = () => {
        const portfolioItems = getVisiblePortfolioItems();
        const newIndex = (currentLightboxIndex - 1 + portfolioItems.length) % portfolioItems.length;
        openLightbox(newIndex);
    };

    const getVisiblePortfolioItems = () => {
        return Array.from(portfolioItems).filter(item => item.style.display !== 'none');
    };

    // ===================================================================
    //  EVENT LISTENERS
    // ===================================================================

    // Verificar sesión al cargar la página
    checkSession();

    // --- Lógica de la Navbar Responsive ---
    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("active");
        navMenu.classList.toggle("active");
    });
    document.querySelectorAll(".nav-link").forEach(n => n.addEventListener("click", () => {
        hamburger.classList.remove("active");
        navMenu.classList.remove("active");
    }));

    // --- Lógica del Header con Scroll ---
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // --- Formulario de Agendar ---
    const today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute('min', today);
    const timeInput = document.getElementById('time');
    const timeError = document.getElementById('time-error');

    // Validación del teléfono - solo números
    const phoneInput = document.getElementById('phone');
    phoneInput.addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '');
    });

    const services = {
        hombre: [{ name: "Corte Fade & Textura", price: "$20.000" }, { name: "Perfilado de Barba", price: "$12.000" }, { name: "Corte Rizado & Degradado", price: "$28.000" }],
        mujer: [{ name: "Corte & Brushing", price: "$30.000" }, { name: "Balayage & Ondas", price: "$75.000" }, { name: "Hidratación Profunda", price: "$25.000" }]
    };
    genderSelect.addEventListener("change", () => {
        const selectedGender = genderSelect.value;
        serviceSelect.innerHTML = '<option value="">Seleccionar servicio...</option>';
        if (selectedGender && services[selectedGender]) {
            services[selectedGender].forEach(service => {
                const option = document.createElement("option");
                option.value = service.name;
                option.textContent = `${service.name} (${service.price})`;
                serviceSelect.appendChild(option);
            });
        }
    });

    const validateTime = () => {
        const selectedDate = new Date(dateInput.value + 'T00:00:00');
        const dayOfWeek = selectedDate.getUTCDay();
        const selectedTime = timeInput.value;

        timeError.style.display = 'none';
        timeError.textContent = '';
        timeInput.setCustomValidity('');

        if (!dateInput.value || !selectedTime) return;

        if (dayOfWeek === 0) {
            timeError.textContent = 'Lo sentimos, no abrimos los domingos.';
            timeError.style.display = 'block';
            timeInput.setCustomValidity('Día no válido.');
            return;
        }

        if (dayOfWeek === 6) {
            if (selectedTime < "09:00" || selectedTime > "14:00") {
                timeError.textContent = 'El horario del sábado es de 09:00 a 14:00 hrs.';
                timeError.style.display = 'block';
                timeInput.setCustomValidity('Hora fuera de rango.');
                return;
            }
        }
        else {
            if (selectedTime < "09:00" || selectedTime > "19:30") {
                timeError.textContent = 'El horario de Lunes a Viernes es de 09:00 a 19:30 hrs.';
                timeError.style.display = 'block';
                timeInput.setCustomValidity('Hora fuera de rango.');
                return;
            }
        }
    };

    dateInput.addEventListener('change', validateTime);
    timeInput.addEventListener('change', validateTime);

    dateInput.addEventListener('input', () => {
        const selectedDate = new Date(dateInput.value + 'T00:00:00');
        if (selectedDate.getUTCDay() === 0) {
            dateInput.setCustomValidity('Los domingos no están disponibles.');
        } else {
            dateInput.setCustomValidity('');
        }
    });

    // SCRIPT.JS (SOLO PARA PRUEBA DE DIAGNÓSTICO)
    bookingForm.addEventListener("submit", function(e) {
        e.preventDefault();
    
        // OBTENER SESIÓN Y USAR DATOS (sin validación de rol)
        const currentSessionUser = JSON.parse(sessionStorage.getItem('riccorte_current_user'));

        if (!currentSessionUser) {
            showNotification('Debes iniciar sesión para agendar.', 'error');
            return; 
        }
    
        // Obtener datos (asumiendo que todos están llenos)
        const phone = document.getElementById("phone").value || 'No Definido';
        const date = document.getElementById("date").value || '2025-01-01';
        const time = document.getElementById("time").value || '10:00';
        const gender = document.getElementById("gender").value || 'Hombre';
        const specificService = document.getElementById("service").value || 'Corte';
    
        const name = currentSessionUser.name; 
        const email = currentSessionUser.email;
        const fullService = `${gender.charAt(0).toUpperCase() + gender.slice(1)} - ${specificService}`;


        // GUARDAR LA CITA (ESTO DEBE FUNCIONAR)
        let citas = JSON.parse(localStorage.getItem('riccorte_citas')) || [];
        const newCita = {
            id: Date.now(),
            nombre: name, 
            email: email, 
            telefono: phone,
            servicio: fullService, 
            fecha: date,
            hora: time,
            createdAt: new Date().toISOString()
        };
        citas.push(newCita);
        localStorage.setItem('riccorte_citas', JSON.stringify(citas));
    
        showNotification(`¡Reserva confirmada, ${name}! Te esperamos el ${date} a las ${time}.`, 10000);
        bookingForm.reset();
    });

    // --- Lógica de la Animación de Scroll ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            } else {
                entry.target.classList.remove('show');
            }
        });
    }, { threshold: 0.1 });
    hiddenElements.forEach((el) => observer.observe(el));

    // --- Lógica del Login/Logout ---
    loginLink.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Verificar si hay sesión activa
        const currentUser = sessionStorage.getItem('riccorte_current_user');
        
        if (currentUser) {
            // Si hay sesión, cerrar sesión
            logout();
        } else {
            // Si no hay sesión, abrir modal de login
            openLogin();
        }
    });

    closeLoginBtn.addEventListener('click', closeLogin);
    
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email-login').value;
        const password = document.getElementById('password').value;

        // --- Lógica de autenticación ---
        const adminEmail = "admin@riccorte.com";
        const adminPass = "admin123";

        // 1. Verificar si es el administrador
        if (email === adminEmail && password === adminPass) {
            const adminData = {
                name: 'Administrador',
                email: adminEmail,
                role: 'admin'
            };
            login(adminData);
            showNotification('¡Bienvenido, Administrador!');
            closeLogin();
            loginForm.reset();
            return;
        }

        // 2. Verificar usuarios registrados en localStorage
        const users = JSON.parse(localStorage.getItem('riccorte_users')) || [];
        const foundUser = users.find(user => user.email === email && user.password === password);

        if (foundUser) {
            const userData = {
                name: foundUser.name,
                email: foundUser.email,
                role: 'user'
            };
            login(userData);
            showNotification(`¡Bienvenido, ${foundUser.name}!`);
            closeLogin();
            loginForm.reset();
        } else {
            showNotification('Correo o contraseña incorrectos.', 'error');
        }
    });

    // --- Lógica del Portfolio Overlay ---
    openPortfolioButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            openPortfolio();
        });
    });
    closePortfolioBtn.addEventListener('click', closePortfolio);
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const filter = button.getAttribute('data-filter');
            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filter === 'todo' || filter === category) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // --- Lógica del Carrusel de la Galería ---
    let currentIndex = 0;
    const slideWidth = slides.length > 0 ? slides[0].getBoundingClientRect().width : 0;
    
    const moveToSlide = (targetIndex) => {
        track.style.transform = 'translateX(-' + slideWidth * targetIndex + 'px)';
        currentIndex = targetIndex;
    };

    nextButton.addEventListener('click', () => {
        if (currentIndex < slides.length - 4) {
            moveToSlide(currentIndex + 1);
        }
    });

    prevButton.addEventListener('click', () => {
        if (currentIndex > 0) {
            moveToSlide(currentIndex - 1);
        }
    });

    // --- Eventos del Lightbox ---
    portfolioItems.forEach((item) => {
        item.addEventListener('click', () => {
            const visibleItems = getVisiblePortfolioItems();
            const actualIndex = visibleItems.indexOf(item);
            if (actualIndex > -1) {
                openLightbox(actualIndex);
            }
        });
    });

    if(lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    if(lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    if(lightboxNext) {
        lightboxNext.addEventListener('click', showNextImage);
    }

    if(lightboxPrev) {
        lightboxPrev.addEventListener('click', showPrevImage);
    }

    document.addEventListener('keydown', (e) => {
        if (lightbox.classList.contains('active')) {
            if (e.key === 'ArrowRight' || e.key === 'Right') {
                showNextImage();
            } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
                showPrevImage();
            } else if (e.key === 'Escape') {
                closeLightbox();
            }
        }
    });

});