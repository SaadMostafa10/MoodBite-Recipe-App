// Application State
let currentUser = null;
let activeMood = null;

// Mood Configuration Data (colors, glows, emojis)
const moodConfig = {
  Happy: {
    accent: '#ff9f43',
    glow: 'rgba(255, 159, 67, 0.25)',
    emoji: '😊',
    gradient: 'linear-gradient(135deg, #0a0a0c 0%, #ff9f43 100%)'
  },
  Sad: {
    accent: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.25)',
    emoji: '😢',
    gradient: 'linear-gradient(135deg, #0a0a0c 0%, #3b82f6 100%)'
  },
  Lazy: {
    accent: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.25)',
    emoji: '😴',
    gradient: 'linear-gradient(135deg, #0a0a0c 0%, #a855f7 100%)'
  },
  Energetic: {
    accent: '#10b981',
    glow: 'rgba(16, 185, 129, 0.25)',
    emoji: '⚡',
    gradient: 'linear-gradient(135deg, #0a0a0c 0%, #10b981 100%)'
  },
  Devastated: {
    accent: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.25)',
    emoji: '💔',
    gradient: 'linear-gradient(135deg, #0a0a0c 0%, #ef4444 100%)'
  }
};

// Document Load Event
document.addEventListener('DOMContentLoaded', () => {
  checkSession();
  setupEventListeners();
});

// Setup click/focus listeners
function setupEventListeners() {
  document.getElementById('logout-btn').addEventListener('click', handleLogout);
  document.getElementById('nav-logo').addEventListener('click', () => {
    if (currentUser) {
      goBackToMoods();
    }
  });

  // Client-side real-time validation listeners
  const regPassword = document.getElementById('reg-password');
  regPassword.addEventListener('input', () => {
    const errorSpan = document.getElementById('reg-password-error');
    if (regPassword.value && !isValidPassword(regPassword.value)) {
      errorSpan.textContent = 'Must be ≥8 chars, with at least 1 letter and 1 number.';
    } else {
      errorSpan.textContent = '';
    }
  });

  const regEmail = document.getElementById('reg-email');
  regEmail.addEventListener('input', () => {
    const errorSpan = document.getElementById('reg-email-error');
    if (regEmail.value && !isValidEmail(regEmail.value)) {
      errorSpan.textContent = 'Please enter a valid email address.';
    } else {
      errorSpan.textContent = '';
    }
  });
}

// Session check with backend
async function checkSession() {
  try {
    const response = await fetch('/api/auth/me');
    if (response.ok) {
      const data = await response.json();
      if (data.user) {
        currentUser = data.user;
        updateUIForLoggedInUser();
        showSection('mood-section');
      } else {
        currentUser = null;
        updateUIForLoggedOutUser();
        showSection('auth-section');
      }
    }
  } catch (error) {
    console.error('Session check failed:', error);
    showSection('auth-section');
  }
}

// Section transition helper
function showSection(sectionId) {
  const sections = ['auth-section', 'mood-section', 'recipe-section'];
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (id === sectionId) {
      el.classList.remove('hidden');
      // Re-trigger animation by removing and adding it
      el.style.animation = 'none';
      el.offsetHeight; // trigger reflow
      el.style.animation = '';
    } else {
      el.classList.add('hidden');
    }
  });
}

// Auth Tabs Switching (Login vs Register)
function switchAuthTab(tab) {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const notification = document.getElementById('auth-notification');

  notification.classList.add('hidden');

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
  } else {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
  }
}

// Input Validators
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidPhone(phone) {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^\+?[0-9]{7,15}$/.test(cleaned);
}

function isValidPassword(password) {
  if (password.length < 8) return false;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  return hasLetter && hasNumber;
}

// Show Alerts
function showAlert(message, type = 'error') {
  const el = document.getElementById('auth-notification');
  el.textContent = message;
  el.className = `notification ${type}`;
  el.classList.remove('hidden');
}

// Handle User Registration
async function handleRegister(event) {
  event.preventDefault();
  const notification = document.getElementById('auth-notification');
  notification.classList.add('hidden');

  const first_name = document.getElementById('reg-firstname').value.trim();
  const last_name = document.getElementById('reg-lastname').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone_number = document.getElementById('reg-phone').value.trim();
  const password = document.getElementById('reg-password').value;

  // Clear errors
  document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');

  // Validation flag
  let valid = true;

  if (!first_name) {
    document.getElementById('reg-firstname-error').textContent = 'First name is required.';
    valid = false;
  }
  if (!last_name) {
    document.getElementById('reg-lastname-error').textContent = 'Last name is required.';
    valid = false;
  }
  if (!isValidEmail(email)) {
    document.getElementById('reg-email-error').textContent = 'Enter a valid email address.';
    valid = false;
  }
  if (!isValidPhone(phone_number)) {
    document.getElementById('reg-phone-error').textContent = 'Enter a valid phone (7-15 digits).';
    valid = false;
  }
  if (!isValidPassword(password)) {
    document.getElementById('reg-password-error').textContent = 'Min. 8 chars, 1 letter, 1 number.';
    valid = false;
  }

  if (!valid) return;

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ first_name, last_name, email, phone_number, password })
    });

    const data = await response.json();

    if (response.ok) {
      currentUser = data.user;
      updateUIForLoggedInUser();
      showAlert('Account created successfully! Welcome.', 'success');
      setTimeout(() => {
        showSection('mood-section');
      }, 1000);
    } else {
      showAlert(data.error || 'Registration failed.');
    }
  } catch (error) {
    console.error('Registration API Error:', error);
    showAlert('Network error. Please try again.');
  }
}

// Handle User Login
async function handleLogin(event) {
  event.preventDefault();
  const notification = document.getElementById('auth-notification');
  notification.classList.add('hidden');

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');

  let valid = true;
  if (!isValidEmail(email)) {
    document.getElementById('login-email-error').textContent = 'Enter a valid email address.';
    valid = false;
  }
  if (!password) {
    document.getElementById('login-password-error').textContent = 'Password is required.';
    valid = false;
  }

  if (!valid) return;

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      currentUser = data.user;
      updateUIForLoggedInUser();
      showSection('mood-section');
    } else {
      showAlert(data.error || 'Invalid credentials.');
    }
  } catch (error) {
    console.error('Login API Error:', error);
    showAlert('Network error. Please try again.');
  }
}

// Handle User Logout
async function handleLogout() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
    currentUser = null;
    updateUIForLoggedOutUser();
    
    // Clear forms
    document.getElementById('login-form').reset();
    document.getElementById('register-form').reset();
    
    switchAuthTab('login');
    showSection('auth-section');
  } catch (error) {
    console.error('Logout error:', error);
  }
}

// Update UI States
function updateUIForLoggedInUser() {
  document.getElementById('user-display-name').textContent = currentUser.first_name;
  document.getElementById('user-profile-menu').classList.remove('hidden');
}

function updateUIForLoggedOutUser() {
  document.getElementById('user-profile-menu').classList.add('hidden');
}

// Handle Mood Selection
function selectMood(mood) {
  activeMood = mood;
  
  // Set Dynamic Accent Colors based on mood
  const config = moodConfig[mood];
  document.documentElement.style.setProperty('--mood-accent', config.accent);
  document.documentElement.style.setProperty('--mood-glow', config.glow);
  
  // Apply visual banner/mood state
  const recipeBanner = document.getElementById('recipe-banner');
  recipeBanner.style.background = config.gradient;

  const moodEmoji = document.getElementById('recipe-mood-emoji');
  const moodName = document.getElementById('recipe-mood-name');
  moodEmoji.textContent = config.emoji;
  moodName.textContent = mood;
  
  // Shift badge colors
  const badge = document.getElementById('recipe-mood-badge');
  badge.style.borderColor = config.accent;
  badge.style.color = config.accent;

  // Retrieve Recommendation
  fetchRecipeRecommendation();
}

// Fetch Recipe Recommendation
async function fetchRecipeRecommendation() {
  try {
    const response = await fetch(`/api/recipes/recommend?mood=${activeMood}`);
    if (response.status === 401) {
      handleLogout();
      return;
    }

    const data = await response.json();

    if (response.ok) {
      displayRecipe(data.recipe);
      showSection('recipe-section');
    } else {
      console.error('Recipe recommend error:', data.error);
      alert(data.error || 'Failed to fetch recommendation.');
    }
  } catch (error) {
    console.error('Recommend API error:', error);
    alert('Failed to connect to recommendation service.');
  }
}

// Display Recipe Content
function displayRecipe(recipe) {
  document.getElementById('recipe-title').textContent = recipe.name;
  document.getElementById('recipe-prep-time').textContent = recipe.prep_time;
  document.getElementById('recipe-description').textContent = recipe.description;

  // Populate Ingredients
  const ingredientsList = document.getElementById('ingredients-list-ul');
  ingredientsList.innerHTML = '';
  recipe.ingredients.forEach(ingredient => {
    const li = document.createElement('li');
    li.textContent = ingredient;
    li.onclick = () => li.classList.toggle('checked');
    ingredientsList.appendChild(li);
  });

  // Populate Instructions
  const instructionsList = document.getElementById('instructions-steps-ol');
  instructionsList.innerHTML = '';
  recipe.instructions.forEach((step, index) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="step-number">${index + 1}</span> ${step}`;
    instructionsList.appendChild(li);
  });

  // Default to Ingredients tab
  switchRecipeTab('ingredients');
}

// Suggest Another Recipe for Active Mood
function suggestAnotherRecipe() {
  // Re-fetch recipe
  fetchRecipeRecommendation();
}

// Return to Grid
function goBackToMoods() {
  activeMood = null;
  // Restore default accent colors
  document.documentElement.style.setProperty('--mood-accent', 'var(--primary)');
  document.documentElement.style.setProperty('--mood-glow', 'var(--primary-glow)');
  showSection('mood-section');
}

// Recipe Card Tabs (Ingredients vs Instructions)
function switchRecipeTab(tab) {
  const ingredientsContent = document.getElementById('recipe-ingredients-content');
  const instructionsContent = document.getElementById('recipe-instructions-content');
  const tabIngredients = document.getElementById('tab-ingredients');
  const tabInstructions = document.getElementById('tab-instructions');

  const config = moodConfig[activeMood] || { accent: 'var(--primary)' };

  if (tab === 'ingredients') {
    ingredientsContent.classList.remove('hidden');
    instructionsContent.classList.add('hidden');
    tabIngredients.classList.add('active');
    tabInstructions.classList.remove('active');
    
    tabIngredients.style.color = config.accent;
    tabInstructions.style.color = 'var(--text-muted)';
  } else {
    ingredientsContent.classList.add('hidden');
    instructionsContent.classList.remove('hidden');
    tabIngredients.classList.remove('active');
    tabInstructions.classList.add('active');
    
    tabInstructions.style.color = config.accent;
    tabIngredients.style.color = 'var(--text-muted)';
  }
}
