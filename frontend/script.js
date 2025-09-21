// Global state
let currentUser = null;
let selectedCar = null;
let allCars = [];

// API base URL
const API_BASE_URL = window.location.origin + '/api';

// DOM elements
const loginModal = document.getElementById('login-modal');
const registerModal = document.getElementById('register-modal');
const reservationModal = document.getElementById('reservation-modal');
const carsContainer = document.getElementById('cars-container');
const reservationsContainer = document.getElementById('reservations-container');
const navAuth = document.getElementById('nav-auth');
const navUser = document.getElementById('nav-user');
const userName = document.getElementById('user-name');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    setDefaultDates();
});

function initializeApp() {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
        validateToken(token);
    } else {
        loadCars();
    }
}

// Set default dates (today and tomorrow)
function setDefaultDates() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    document.getElementById('start-date').value = today.toISOString().split('T')[0];
    document.getElementById('end-date').value = tomorrow.toISOString().split('T')[0];
    document.getElementById('reservation-start-date').value = today.toISOString().split('T')[0];
    document.getElementById('reservation-end-date').value = tomorrow.toISOString().split('T')[0];
}

// Event listeners
function setupEventListeners() {
    // Modal controls
    document.getElementById('login-btn').addEventListener('click', () => showModal('login-modal'));
    document.getElementById('register-btn').addEventListener('click', () => showModal('register-modal'));
    document.getElementById('login-close').addEventListener('click', () => hideModal('login-modal'));
    document.getElementById('register-close').addEventListener('click', () => hideModal('register-modal'));
    document.getElementById('reservation-close').addEventListener('click', () => hideModal('reservation-modal'));

    // Auth form switching
    document.getElementById('switch-to-register').addEventListener('click', (e) => {
        e.preventDefault();
        hideModal('login-modal');
        showModal('register-modal');
    });
    document.getElementById('switch-to-login').addEventListener('click', (e) => {
        e.preventDefault();
        hideModal('register-modal');
        showModal('login-modal');
    });

    // Forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('reservation-form').addEventListener('submit', handleReservation);

    // Navigation
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    document.getElementById('admin-btn').addEventListener('click', () => window.location.href = '/admin.html');
    document.getElementById('my-reservations-btn').addEventListener('click', showReservations);
    document.getElementById('back-to-cars-btn').addEventListener('click', showCars);

    // Search and filter
    document.getElementById('search-btn').addEventListener('click', handleSearch);
    document.getElementById('filter-cars-btn').addEventListener('click', handleDateFilter);
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Date change listeners for price calculation
    document.getElementById('reservation-start-date').addEventListener('change', updatePriceCalculation);
    document.getElementById('reservation-end-date').addEventListener('change', updatePriceCalculation);

    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// Modal functions
function showModal(modalId) {
    const modal = new bootstrap.Modal(document.getElementById(modalId));
    modal.show();
    clearErrors();
}

function hideModal(modalId) {
    const modal = bootstrap.Modal.getInstance(document.getElementById(modalId));
    if (modal) {
        modal.hide();
    }
    clearErrors();
}

function clearErrors() {
    document.querySelectorAll('.alert-danger-custom').forEach(el => {
        el.classList.add('d-none');
        el.textContent = '';
    });
}

// Auth functions
async function validateToken(token) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            updateUIForLoggedInUser();
            loadCars();
        } else {
            localStorage.removeItem('token');
            loadCars();
        }
    } catch (error) {
        console.error('Token validation failed:', error);
        localStorage.removeItem('token');
        loadCars();
    }
}

async function handleLogin(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const credentials = {
        username: formData.get('username'),
        password: formData.get('password')
    };

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(credentials)
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            currentUser = data.user;
            updateUIForLoggedInUser();
            hideModal('login-modal');
            showSuccess('Login successful!');
        } else {
            showError('login-error', data.error);
        }
    } catch (error) {
        showError('login-error', 'Network error. Please try again.');
    }
}

async function handleRegister(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const userData = {
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password')
    };

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            currentUser = data.user;
            updateUIForLoggedInUser();
            hideModal('register-modal');
            showSuccess('Registration successful! Welcome to CarRental!');
        } else {
            showError('register-error', data.error);
        }
    } catch (error) {
        showError('register-error', 'Network error. Please try again.');
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    currentUser = null;
    updateUIForLoggedOutUser();
    showCars();
    showSuccess('Logged out successfully!');
}

function updateUIForLoggedInUser() {
    navAuth.classList.add('d-none');
    navUser.classList.remove('d-none');
    userName.textContent = currentUser.username;
}

function updateUIForLoggedOutUser() {
    navAuth.classList.remove('d-none');
    navUser.classList.add('d-none');
}

// Car functions
async function loadCars(startDate = null, endDate = null) {
    try {
        let url = `${API_BASE_URL}/cars`;
        if (startDate && endDate) {
            url += `?start_date=${startDate}&end_date=${endDate}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (response.ok) {
            allCars = data.cars;
            displayCars(allCars);
        } else {
            showError('general', 'Failed to load cars');
        }
    } catch (error) {
        console.error('Failed to load cars:', error);
        showError('general', 'Network error while loading cars');
    }
}

function displayCars(cars) {
    document.getElementById('cars-count').textContent = `${cars.length} cars found`;

    if (cars.length === 0) {
        carsContainer.innerHTML = `
            <div class="col-12">
                <div class="text-center py-5">
                    <i class="bi bi-car-front" style="font-size: 4rem; color: #cbd5e1;"></i>
                    <h4 class="text-muted mt-3">No cars available</h4>
                    <p class="text-muted">Try adjusting your search criteria or dates</p>
                </div>
            </div>
        `;
        return;
    }

    carsContainer.innerHTML = cars.map(car => `
        <div class="col-lg-4 col-md-6 mb-4">
            <div class="car-card ${car.is_available === 0 ? 'opacity-75' : ''} h-100">
                <div class="position-relative">
                    <img src="${car.image_url}" alt="${car.make} ${car.model}" class="car-image"
                         onerror="this.onerror=null; this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5OTk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkNhciBJbWFnZTwvdGV4dD48L3N2Zz4=';">
                    <span class="car-badge ${car.is_available === 0 ? 'unavailable' : ''}">
                        ${car.is_available === 0 ? 'Unavailable' : 'Available'}
                    </span>
                </div>
                <div class="card-body p-4">
                    <h5 class="card-title fw-bold text-dark mb-2">${car.make} ${car.model}</h5>
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <div class="text-muted">
                            <i class="bi bi-calendar me-1"></i>${car.year}
                        </div>
                        <div class="text-muted">
                            <i class="bi bi-palette me-1"></i>${car.color}
                        </div>
                    </div>
                    <div class="text-center">
                        <div class="price-badge mb-3">
                            $${car.price_per_day}/day
                        </div>
                        ${car.is_available === 0 ?
                            '<button class="btn btn-secondary disabled w-100" disabled><i class="bi bi-x-circle me-2"></i>Not Available</button>' :
                            `<button class="btn btn-primary-custom w-100" onclick="selectCarForReservation(${car.id})" ${!currentUser ? 'disabled title="Please login to reserve"' : ''}>
                                <i class="bi bi-calendar-plus me-2"></i>${currentUser ? 'Reserve Now' : 'Login to Reserve'}
                            </button>`
                        }
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

async function handleSearch() {
    const searchTerm = document.getElementById('search-input').value.trim();

    if (!searchTerm) {
        displayCars(allCars);
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/cars/search/${encodeURIComponent(searchTerm)}`);
        const data = await response.json();

        if (response.ok) {
            displayCars(data.cars);
        } else {
            showError('general', 'Search failed');
        }
    } catch (error) {
        console.error('Search failed:', error);
        showError('general', 'Network error during search');
    }
}

function handleDateFilter() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;

    if (!startDate || !endDate) {
        showError('general', 'Please select both start and end dates');
        return;
    }

    if (new Date(endDate) <= new Date(startDate)) {
        showError('general', 'End date must be after start date');
        return;
    }

    loadCars(startDate, endDate);
}

// Reservation functions
function selectCarForReservation(carId) {
    if (!currentUser) {
        showModal('login-modal');
        return;
    }

    selectedCar = allCars.find(car => car.id === carId);
    if (!selectedCar) return;

    // Update reservation modal
    document.getElementById('reservation-details').innerHTML = `
        <div class="car-info">
            <h3>${selectedCar.make} ${selectedCar.model}</h3>
            <p>Year: ${selectedCar.year} | Color: ${selectedCar.color}</p>
            <p class="car-price">$${selectedCar.price_per_day}/day</p>
        </div>
    `;

    // Set default dates
    const startDate = document.getElementById('start-date').value || new Date().toISOString().split('T')[0];
    const endDate = document.getElementById('end-date').value || new Date(Date.now() + 86400000).toISOString().split('T')[0];

    document.getElementById('reservation-start-date').value = startDate;
    document.getElementById('reservation-end-date').value = endDate;

    updatePriceCalculation();
    showModal('reservation-modal');
}

function updatePriceCalculation() {
    if (!selectedCar) return;

    const startDate = new Date(document.getElementById('reservation-start-date').value);
    const endDate = new Date(document.getElementById('reservation-end-date').value);

    if (startDate && endDate && endDate > startDate) {
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        const totalPrice = days * selectedCar.price_per_day;

        document.getElementById('price-calculation').innerHTML = `
            <div class="price-breakdown">
                <span>Daily Rate:</span>
                <span>$${selectedCar.price_per_day}</span>
            </div>
            <div class="price-breakdown">
                <span>Number of Days:</span>
                <span>${days}</span>
            </div>
            <div class="price-breakdown total-price">
                <span>Total Price:</span>
                <span>$${totalPrice.toFixed(2)}</span>
            </div>
        `;
    } else {
        document.getElementById('price-calculation').innerHTML = '';
    }
}

async function handleReservation(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const reservationData = {
        car_id: selectedCar.id,
        start_date: formData.get('start-date'),
        end_date: formData.get('end-date')
    };

    try {
        const response = await fetch(`${API_BASE_URL}/reservations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(reservationData)
        });

        const data = await response.json();

        if (response.ok) {
            hideModal('reservation-modal');
            showSuccess('Reservation created successfully!');
            loadCars(); // Refresh cars list
        } else {
            showError('reservation-error', data.error);
        }
    } catch (error) {
        showError('reservation-error', 'Network error. Please try again.');
    }
}

// Reservations management
async function showReservations() {
    if (!currentUser) return;

    document.getElementById('cars-section').classList.add('d-none');
    document.getElementById('reservations-section').classList.remove('d-none');

    try {
        const response = await fetch(`${API_BASE_URL}/reservations`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            displayReservations(data.reservations);
        } else {
            showError('general', 'Failed to load reservations');
        }
    } catch (error) {
        console.error('Failed to load reservations:', error);
        showError('general', 'Network error while loading reservations');
    }
}

function displayReservations(reservations) {
    if (reservations.length === 0) {
        reservationsContainer.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-calendar-x" style="font-size: 4rem; color: #cbd5e1;"></i>
                <h4 class="text-muted mt-3">No reservations yet</h4>
                <p class="text-muted">Start by reserving a car from our available fleet</p>
                <button class="btn btn-primary-custom mt-3" onclick="showCars()">
                    <i class="bi bi-car-front me-2"></i>Browse Cars
                </button>
            </div>
        `;
        return;
    }

    reservationsContainer.innerHTML = reservations.map(reservation => `
        <div class="reservation-card">
            <div class="row align-items-center">
                <div class="col-md-2 text-center mb-3 mb-md-0">
                    <img src="${reservation.image_url}" alt="${reservation.make} ${reservation.model}"
                         class="img-fluid rounded" style="max-height: 80px; object-fit: cover;">
                </div>
                <div class="col-md-6">
                    <h5 class="fw-bold text-dark mb-2">
                        <i class="bi bi-car-front text-primary me-2"></i>
                        ${reservation.make} ${reservation.model}
                    </h5>
                    <div class="row text-muted small">
                        <div class="col-sm-6">
                            <i class="bi bi-calendar-range me-1"></i>
                            ${formatDate(reservation.start_date)} - ${formatDate(reservation.end_date)}
                        </div>
                        <div class="col-sm-6">
                            <i class="bi bi-clock me-1"></i>
                            Booked: ${formatDate(reservation.created_at)}
                        </div>
                    </div>
                </div>
                <div class="col-md-2 text-center">
                    <div class="fw-bold text-primary" style="font-size: 1.2rem;">$${reservation.total_price}</div>
                    <small class="text-muted">Total</small>
                </div>
                <div class="col-md-2 text-center">
                    <span class="status-badge status-${reservation.status} mb-2 d-block">
                        <i class="bi bi-${reservation.status === 'active' ? 'check-circle' : 'x-circle'} me-1"></i>
                        ${reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                    </span>
                    ${reservation.status === 'active' && new Date(reservation.start_date) >= new Date() ?
                        `<button class="btn btn-outline-danger btn-sm" onclick="cancelReservation(${reservation.id})">
                            <i class="bi bi-x-circle me-1"></i>Cancel
                        </button>` :
                        ''
                    }
                </div>
            </div>
        </div>
    `).join('');
}

async function cancelReservation(reservationId) {
    if (!confirm('Are you sure you want to cancel this reservation?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/reservations/${reservationId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });

        if (response.ok) {
            showSuccess('Reservation cancelled successfully!');
            showReservations(); // Refresh reservations list
        } else {
            const data = await response.json();
            showError('general', data.error);
        }
    } catch (error) {
        console.error('Failed to cancel reservation:', error);
        showError('general', 'Network error while cancelling reservation');
    }
}

function showCars() {
    document.getElementById('reservations-section').classList.add('d-none');
    document.getElementById('cars-section').classList.remove('d-none');
}

// Utility functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('d-none');
    } else {
        // Create a temporary error toast
        showToast(message, 'danger');
    }
}

function showSuccess(message) {
    showToast(message, 'success');
}

function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container') || createToastContainer();

    const toastId = 'toast-' + Date.now();
    const iconClass = type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle';
    const bgClass = type === 'success' ? 'bg-success' : 'bg-danger';

    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast align-items-center text-white border-0 ${bgClass}`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <i class="bi ${iconClass} me-2"></i>${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;

    toastContainer.appendChild(toast);

    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();

    // Remove toast element after it's hidden
    toast.addEventListener('hidden.bs.toast', () => {
        toastContainer.removeChild(toast);
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}