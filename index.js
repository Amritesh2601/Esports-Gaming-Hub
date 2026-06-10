// index.js

// --- DOM Elements ---
const modalOverlay = document.getElementById('modalOverlay');
const registerModal = document.getElementById('registerModal');
const loginModal = document.getElementById('loginModal');
const createTournamentModal = document.getElementById('createTournamentModal');

// Buttons
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const createTournamentBtnHeader = document.getElementById('createTournamentBtnHeader');
const createTournamentBtnHero = document.getElementById('createTournamentBtnHero');
const profileBtn = document.getElementById('profileBtn');

// Forms
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const createTournamentForm = document.getElementById('createTournamentForm');
const contactForm = document.getElementById('contactForm'); // <-- NEW: Contact Form DOM Element

const alertMessage = document.getElementById('alert-message');

// --- 1. INJECT PROFILE MODAL HTML DYNAMICALLY ---
const profileModalHTML = `
    <div id="profileModal" class="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-800 p-8 rounded-xl shadow-2xl z-[60] w-full max-w-md hidden">
        <div class="text-center mb-6">
            <div class="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold text-white border-4 border-gray-700" id="profileAvatar">U</div>
            <h2 class="text-3xl font-bold text-white" id="profileUsername">Username</h2>
            <span class="px-3 py-1 bg-green-900 text-green-400 rounded-full text-xs font-semibold uppercase tracking-wide mt-2 inline-block" id="profileRole">Player</span>
        </div>
        <div class="space-y-4 border-t border-gray-700 pt-4">
            <div class="flex justify-between text-gray-300">
                <span class="font-medium">Email:</span>
                <span id="profileEmail" class="text-white">user@example.com</span>
            </div>
            <div class="flex justify-between text-gray-300">
                <span class="font-medium">Member Since:</span>
                <span id="profileJoined" class="text-white">Jan 2025</span>
            </div>
        </div>
        <button id="logoutBtn" class="mt-8 w-full py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition duration-150 shadow-lg">
            Log Out
        </button>
    </div>
`;
document.body.insertAdjacentHTML('beforeend', profileModalHTML);
const profileModal = document.getElementById('profileModal');
const logoutBtn = document.getElementById('logoutBtn');


// --- Modal Helper Functions ---

function showModal(modalElement) {
    modalOverlay.classList.remove('hidden');
    modalElement.classList.remove('hidden');
}

function hideAllModals() {
    modalOverlay.classList.add('hidden');
    registerModal.classList.add('hidden');
    loginModal.classList.add('hidden');
    createTournamentModal.classList.add('hidden');
    profileModal.classList.add('hidden');
}

function showAlert(message, type = 'success') {
    alertMessage.textContent = message;
    alertMessage.className = ''; 
    
    // Tailwind styling for the alert box
    alertMessage.className = type === 'success' 
        ? 'fixed top-5 right-5 bg-green-600 text-white px-6 py-3 rounded shadow-lg z-[70]' 
        : 'fixed top-5 right-5 bg-red-600 text-white px-6 py-3 rounded shadow-lg z-[70]';
        
    alertMessage.style.display = 'block';
    setTimeout(() => {
        alertMessage.style.display = 'none';
    }, 4000);
}


// --- Form Validation Helper Functions ---

function clearError(inputElement, errorId) {
    inputElement.classList.remove('input-error');
    inputElement.classList.remove('border-red-600'); // Clean up Tailwind error class
    inputElement.classList.add('border-gray-600'); // Restore default border
    const errorDiv = document.getElementById(errorId);
    if (errorDiv) {
        errorDiv.textContent = '';
    }
}

function displayError(inputElement, errorId, message) {
    inputElement.classList.add('input-error');
    inputElement.classList.add('border-red-600'); // Add Tailwind error class
    inputElement.classList.remove('border-gray-600'); // Remove default border
    const errorDiv = document.getElementById(errorId);
    if (errorDiv) {
        errorDiv.textContent = message;
    }
}

function isValidEmail(email) {
    // Basic regex for email format check
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}


// --- CONTACT FORM SUBMISSION HANDLER ---

/**
 * Client-side validation for the Contact Us form.
 * Attaches to the form submission event.
 */
async function handleContactFormSubmission(event) { // <-- Made function async
    // 1. Prevent the default HTML form submission
    event.preventDefault(); 

    // 2. Get the form elements
    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const messageInput = document.getElementById('contactMessage');
    
    let isValid = true;

    // 3. Clear previous errors first
    clearError(nameInput, 'contactName-error');
    clearError(emailInput, 'contactEmail-error');
    clearError(messageInput, 'contactMessage-error');

    // --- Validation Checks ---

    // Name Validation
    if (nameInput.value.trim().length < 3) {
        displayError(nameInput, 'contactName-error', 'Name must be at least 3 characters.');
        isValid = false;
    }

    // Email Validation
    if (emailInput.value.trim() === "") {
        displayError(emailInput, 'contactEmail-error', 'Email is required.');
        isValid = false;
    } else if (!isValidEmail(emailInput.value.trim())) {
        displayError(emailInput, 'contactEmail-error', 'Please enter a valid email address.');
        isValid = false;
    }

    // Message Validation
    if (messageInput.value.trim().length < 10) {
        displayError(messageInput, 'contactMessage-error', 'Message must be at least 10 characters.');
        isValid = false;
    }

    // 4. If validation failed, stop here
    if (!isValid) {
        showAlert('Please correct the form errors.', 'error');
        return;
    }

    // 5. If validation passes, proceed with API submission
    try {
        const response = await fetch('http://localhost:3000/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                name: nameInput.value, 
                email: emailInput.value, 
                message: messageInput.value 
            }),
        });

        const data = await response.json();
        
        if (response.ok) {
            showAlert(data.message || 'Thank you! Your message has been received.', 'success');
            contactForm.reset();
        } else {
            showAlert(data.message || 'Error submitting message. Please try again.', 'error');
        }

    } catch (error) {
        showAlert('A connection error occurred. Check if the server is running.', 'error');
        console.error("Contact Form Network Error:", error);
    }
}

// --- Event Listeners ---

loginBtn.addEventListener('click', () => showModal(loginModal));
registerBtn.addEventListener('click', () => showModal(registerModal));

// Create Tournament Buttons
if(createTournamentBtnHeader) {
    createTournamentBtnHeader.addEventListener('click', () => showModal(createTournamentModal));
}
if(createTournamentBtnHero) {
    createTournamentBtnHero.addEventListener('click', () => showModal(createTournamentModal));
}

// --- NEW: CONTACT FORM LISTENER ---
contactForm.addEventListener('submit', handleContactFormSubmission);


// --- PROFILE BUTTON LOGIC ---
profileBtn.addEventListener('click', async () => {
    // Check if user is logged in via LocalStorage
    const currentUser = localStorage.getItem('currentUser');

    if (!currentUser) {
        showAlert('Please Log In to view your profile', 'error');
        showModal(loginModal);
        return;
    }

    // Fetch User Data
    try {
        const response = await fetch(`http://localhost:3000/api/profile/${currentUser}`);
        const data = await response.json();

        if (data.success) {
            // Populate Modal
            document.getElementById('profileUsername').textContent = data.user.username;
            document.getElementById('profileEmail').textContent = data.user.email;
            document.getElementById('profileRole').textContent = data.user.role;
            document.getElementById('profileAvatar').textContent = data.user.username.charAt(0).toUpperCase();
            
            // Format Date
            const date = new Date(data.user.joined);
            document.getElementById('profileJoined').textContent = date.toLocaleDateString();

            showModal(profileModal);
        } else {
            showAlert('Could not load profile', 'error');
        }
    } catch (error) {
        console.error(error);
        showAlert('Server error loading profile', 'error');
    }
});

// --- LOGOUT LOGIC ---
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('currentUser'); // Clear session
    hideAllModals();
    showAlert('Logged out successfully', 'success');
    // Optional: Reload page to reset UI state
    // location.reload(); 
});


// Switching between modals
const switchToLogin = document.getElementById('switchToLogin');
const switchToRegister = document.getElementById('switchToRegister');

if(switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        registerModal.classList.add('hidden');
        showModal(loginModal);
    });
}

if(switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        loginModal.classList.add('hidden');
        showModal(registerModal);
    });
}

// Close modal when clicking outside
modalOverlay.addEventListener('click', hideAllModals);


// --- API Form Handlers ---

// 1. Register Handler
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    try {
        const response = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password }),
        });

        const data = await response.json();
        
        hideAllModals(); 
        if (response.ok) {
            showAlert(data.message, 'success');
            registerForm.reset();
        } else {
            showAlert(data.message, 'error');
        }

    } catch (error) {
        hideAllModals();
        showAlert('A connection error occurred.', 'error');
        console.error("Network Error:", error);
    }
});

// 2. Login Handler
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('logUsername').value;
    const password = document.getElementById('logPassword').value;

    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        hideAllModals();
        if (response.ok) {
            // --- SAVE USER TO LOCAL STORAGE ---
            localStorage.setItem('currentUser', data.user.username);
            
            showAlert(data.message, 'success');
            loginForm.reset();
        } else {
            showAlert(data.message, 'error');
        }

    } catch (error) {
        hideAllModals();
        showAlert('A connection error occurred.', 'error');
        console.error("Network Error:", error);
    }
});

// 3. Create Tournament Handler
createTournamentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const tournamentName = document.getElementById('tournamentName').value;
    const gameName = document.getElementById('gameName').value; 

    try {
        const response = await fetch('http://localhost:3000/api/create-tournament', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                tournamentName: tournamentName, 
                game: gameName 
            }),
        });

        const data = await response.json();
        
        hideAllModals();
        if (response.ok) {
            showAlert(data.message, 'success');
            createTournamentForm.reset();
        } else {
            showAlert(data.message, 'error');
        }

    } catch (error) {
        hideAllModals();
        showAlert('A connection error occurred.', 'error');
        console.error("Network Error:", error);
    }
});