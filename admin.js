// TODO: Replace with your Firebase project configuration
// MUST MATCH app.js CONFIG
const firebaseConfig = {
    apiKey: "AIzaSyCUP-Wtuul34IC5yn1cIp19Cq8egNovlpE",
    authDomain: "persistent-counter-amhk2.firebaseapp.com",
    databaseURL: "https://persistent-counter-amhk2-default-rtdb.firebaseio.com",
    projectId: "persistent-counter-amhk2",
    storageBucket: "persistent-counter-amhk2.firebasestorage.app",
    messagingSenderId: "654229224994",
    appId: "1:654229224994:web:e1b76558f6cf96ff9a947b"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const auth = firebase.auth();

// DOM Elements
const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const emailInput = document.getElementById('admin-email');
const passwordInput = document.getElementById('admin-password');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const loginError = document.getElementById('login-error');
const usersList = document.getElementById('users-list');
const cityFilter = document.getElementById('admin-city-filter');

let allUsers = {};

// Auth State Listener
auth.onAuthStateChanged((user) => {
    if (user) {
        // User is signed in
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        startListening();
    } else {
        // User is signed out
        loginSection.style.display = 'block';
        dashboardSection.style.display = 'none';
        usersList.innerHTML = ''; // Clear data
        allUsers = {};
    }
});

// Login
loginBtn.addEventListener('click', () => {
    const email = emailInput.value;
    const password = passwordInput.value;

    loginError.style.display = 'none';
    loginBtn.innerText = 'جاري الدخول...';

    auth.signInWithEmailAndPassword(email, password)
        .catch((error) => {
            console.error(error);
            loginError.innerText = "خطأ في البريد أو كلمة المرور";
            loginError.style.display = 'block';
        })
        .finally(() => {
            loginBtn.innerText = 'دخول';
        });
});

// Logout
logoutBtn.addEventListener('click', () => {
    auth.signOut();
});

// Data Logic (Only runs when logged in)
function startListening() {
    db.ref('locations').on('value', (snapshot) => {
        allUsers = snapshot.val() || {};
        renderUsers();
    });
}

cityFilter.addEventListener('change', renderUsers);

function renderUsers() {
    usersList.innerHTML = '';
    const selectedCity = cityFilter.value;

    if (Object.keys(allUsers).length === 0) {
        usersList.innerHTML = '<div class="user-card"><h3>لا يوجد مستخدمين حالياً</h3></div>';
        return;
    }

    Object.keys(allUsers).forEach(key => {
        const user = allUsers[key];

        // Filter logic
        if (selectedCity !== 'all' && user.city !== selectedCity) return;

        const userCard = document.createElement('div');
        userCard.className = 'user-card';

        const typeLabel = user.type === 'driver' ? 'سائق 🚕' : 'راكب 🙋‍♂️';
        const statusLabel = user.status === 'banned' ? '<span style="color:red">(محظور)</span>' : '<span style="color:green">(نشط)</span>';
        const cityLabel = getCityName(user.city);

        userCard.innerHTML = `
            <div style="text-align: right;">
                <h3>${typeLabel} - ${cityLabel}</h3>
                <p>الحالة: ${statusLabel}</p>
                <p style="font-size: 0.8rem; color: #ccc;">ID: ${key}</p>
            </div>
            <div style="display: flex; gap: 0.5rem;">
                ${user.status !== 'banned' ?
                `<button onclick="banUser('${key}')" class="btn btn-danger" style="background: #f59e0b;">حظر</button>` :
                `<button onclick="unbanUser('${key}')" class="btn btn-primary" style="width: auto;">فك الحظر</button>`
            }
                <button onclick="deleteUser('${key}')" class="btn btn-danger">حذف</button>
            </div>
        `;

        usersList.appendChild(userCard);
    });
}

function getCityName(cityKey) {
    const names = {
        tripoli: 'طرابلس',
        benghazi: 'بنغازي',
        misrata: 'مصراتة',
        zawiya: 'الزاوية',
        sebha: 'سبها'
    };
    return names[cityKey] || cityKey;
}

window.banUser = function (userId) {
    if (confirm('هل أنت متأكد من حظر هذا المستخدم؟')) {
        db.ref('locations/' + userId + '/status').set('banned');
    }
};

window.unbanUser = function (userId) {
    db.ref('locations/' + userId + '/status').set('active');
};

window.deleteUser = function (userId) {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم نهائياً؟')) {
        db.ref('locations/' + userId).remove();
    }
};
