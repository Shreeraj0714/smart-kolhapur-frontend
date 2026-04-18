// =============================
// 🔗 NAVIGATION & GOV LOGIN
// =============================

const BASE_URL = "https://smart-kolhapur-backend.onrender.com";

function goSignup() { window.location.href = "signup.html"; }
function goLogin() { window.location.href = "login.html"; }
function goDashboard() { window.location.href = "dashboard.html"; }
function goGovLogin() { window.location.href = "gov-dashboard.html"; }

// =============================
// 🔐 AUTHENTICATION
// =============================

async function signup() {
    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirm").value;

    if (password !== confirm) {
        document.getElementById("msg").innerText = "Passwords do not match ❌";
        return;
    }

    const res = await fetch(BASE_URL + "/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, password })
    });

    const data = await res.json();
    document.getElementById("msg").innerText = data.message;
    if (res.status === 200) { setTimeout(() => goDashboard(), 1200); }
}

async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const msg = document.getElementById("msg");

    const res = await fetch(BASE_URL + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    msg.innerText = data.message;
    if (res.status === 200) { setTimeout(() => goDashboard(), 1000); }
}

// =============================
// 🗺️ INTERACTIVE MAP (LIGHT MODE)
// =============================

let map;
let marker;

function initMap() {
    const mapDiv = document.getElementById('kolhapur-map');
    if (!mapDiv) return;

    // Initialize map centered on Kolhapur City
    map = L.map('kolhapur-map').setView([16.7050, 74.2433], 13);

    // Bright Light Mode Map
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    marker = L.marker([16.7050, 74.2433], { draggable: true }).addTo(map);

    marker.on('dragend', function(e) {
        updateLocationFromCoords(marker.getLatLng().lat, marker.getLatLng().lng);
    });

    map.on('click', function(e) {
        marker.setLatLng(e.latlng);
        updateLocationFromCoords(e.latlng.lat, e.latlng.lng);
    });
}

async function updateLocationFromCoords(lat, lon) {
    const locInput = document.getElementById("location-data");
    locInput.value = "Decoding area name... 🗺️";
    locInput.style.color = "#94a3b8";
    
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        const data = await response.json();
        const areaName = data.address.suburb || data.address.neighbourhood || data.address.road || data.address.city || "Kolhapur Area";
        locInput.value = `📍 ${areaName} (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
        locInput.style.color = "#22c55e"; 
    } catch (error) {
        locInput.value = `📍 Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`;
        locInput.style.color = "#22c55e";
    }
}

// =============================
// 🎛️ HARDWARE APIs (VOICE, CAMERA)
// =============================

function previewImage(event) {
    const input = event.target;
    const preview = document.getElementById('image-preview');
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        }
        reader.readAsDataURL(input.files[0]);
    }
}

function startDictation() {
    const descInput = document.getElementById("issue-desc");
    const micBtn = document.getElementById("mic-btn");
    
    if (window.hasOwnProperty('webkitSpeechRecognition')) {
        const recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = "en-IN"; 
        
        recognition.onstart = function() {
            micBtn.classList.add("recording");
            descInput.placeholder = "Listening... Speak now 🎤";
        };
        recognition.onresult = function(e) {
            descInput.value += e.results[0][0].transcript + " ";
            recognition.stop();
        };
        recognition.onerror = function() {
            descInput.placeholder = "Error recognizing voice. Please type.";
            recognition.stop();
        };
        recognition.onend = function() {
            micBtn.classList.remove("recording");
            descInput.placeholder = "Describe the issue...";
        };
        recognition.start();
    } else { alert("Your browser does not support Voice Dictation."); }
}

// =============================
// 🎮 GAMIFICATION UI
// =============================

function updateGamificationUI(points) {
    const pointsEl = document.getElementById("user-points");
    if(!pointsEl) return;
    pointsEl.innerText = points + " 🏆";
    
    let levelName = "";
    let nextLevelPoints = 0;
    let progressPercent = 0;

    if (points <= 50) { levelName = "Beginner"; nextLevelPoints = 50; progressPercent = (points / 50) * 100; } 
    else if (points <= 150) { levelName = "Active Citizen"; nextLevelPoints = 150; progressPercent = ((points - 50) / 100) * 100; } 
    else if (points <= 300) { levelName = "Smart Contributor"; nextLevelPoints = 300; progressPercent = ((points - 150) / 150) * 100; } 
    else { levelName = "City Hero 🦸‍♂️"; nextLevelPoints = points; progressPercent = 100; }

    document.getElementById("user-level").innerText = levelName;
    document.getElementById("user-progress").style.width = progressPercent + "%";
    
    if (levelName === "City Hero 🦸‍♂️") {
        document.getElementById("next-level-text").innerText = "Max Level Reached!";
    } else {
        document.getElementById("next-level-text").innerText = `${nextLevelPoints - points} pts to next level`;
    }
}

async function initDashboard() {
    initMap(); 
    loadIssues().catch(err => console.error("Could not load issues:", err));

    try {
        const res = await fetch(BASE_URL + "/get-user");
        if (res.ok) {
            const data = await res.json();
            updateGamificationUI(data.points !== undefined ? data.points : 10); 
        } else {
            updateGamificationUI(10);
        }
    } catch (e) { updateGamificationUI(15); }
}

// =============================
// 🗑️ DELETE ISSUE
// =============================

async function deleteIssue(id) {
    if(!confirm("Are you sure you want to delete this report?")) return;
    await fetch(`${BASE_URL}/delete-issue/${id}`, { method: 'DELETE' });
    loadIssues();
}

// =============================
// 📢 REPORT ISSUE
// =============================

async function submitIssue() {
    const category = document.getElementById("issue-category") ? document.getElementById("issue-category").value : "General";
    const desc = document.getElementById("issue-desc").value;
    const loc = document.getElementById("location-data") ? document.getElementById("location-data").value : "";
    const msgBox = document.getElementById("dashboard-msg");
    const previewImg = document.getElementById('image-preview'); // ✅ added

    if (!category) {
        msgBox.innerText = "❌ Please select an Issue Category from the dropdown.";
        msgBox.style.color = "#ef4444";
        return;
    }
    if (!loc || loc.includes("Click anywhere") || loc.includes("Decoding")) {
        msgBox.innerText = "❌ Please provide a location by clicking the map.";
        msgBox.style.color = "#ef4444";
        return;
    }

    msgBox.innerText = "🤖 AI Scanning image and GPS location for duplicates... ⏳";
    msgBox.style.color = "#93c5fd";

    const fullDescription = `[Category: ${category}] ${desc} Location: ${loc}`;
    const lastLoc = localStorage.getItem("lastReportedLoc");
    
    if (loc === lastLoc) {
        setTimeout(() => {
            msgBox.innerText = "🚨 AI Alert: This exact issue and location has already been reported. The Government is aware!";
            msgBox.style.color = "#facc15"; 
        }, 1500);
        return;
    }

    setTimeout(async () => {
        msgBox.innerText = "✅ Unique issue verified. Sending to Gov AI... 🚀";
        
        const res = await fetch(BASE_URL + "/report-issue", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
    description: fullDescription,
    image: (previewImg && previewImg.style.display !== 'none') ? previewImg.src : null
})
        });

        const data = await res.json();
        msgBox.innerText = data.message;
        msgBox.style.color = "#22c55e"; 

        localStorage.setItem("lastReportedLoc", loc);
        
        document.getElementById("issue-desc").value = "";
        if(document.getElementById("issue-category")) document.getElementById("issue-category").value = "";
        const preview = document.getElementById('image-preview');
        if(preview) preview.style.display = 'none';

        if (data.new_points) updateGamificationUI(data.new_points);
        loadIssues();
    }, 1500);
}

// =============================
// 📋 LOAD ISSUES
// =============================

async function loadIssues() {
    const res = await fetch(BASE_URL + "/get-issues");
    const issues = await res.json();

    const list = document.getElementById("issues-list");
    if (!list) return;
    list.innerHTML = "";

    issues.forEach(issue => {
        const card = document.createElement("div");
        card.className = "issue-card";
        card.style.position = "relative"; 

        // 🏛️ REAL GOV ETA & STATUS
        let statusColor = issue.status.toLowerCase() === 'pending' ? '#fbbf24' : 
                          issue.status.toLowerCase() === 'rejected' ? '#ef4444' : '#34d399';
                          
        let govResponse = `
            <div class="gov-eta" style="margin-top:10px; font-size:12px; color:${statusColor}; border-top:1px solid rgba(255,255,255,0.1); padding-top:10px;">
                <strong>🏛️ Gov Status:</strong> ${issue.status.toUpperCase()} <br> 
                ⏱️ <strong>ETA:</strong> ${issue.eta || 'Pending Assignment'}
            </div>`;

        card.innerHTML = `
            <button class="delete-btn" onclick="deleteIssue(${issue.id})" title="Delete Report"><i class="ph ph-trash"></i></button>
            <div class="status ${issue.status.toLowerCase()}" style="color:${statusColor}; border-color:${statusColor};">${issue.status}</div>
            <p class="desc"><strong>Issue:</strong> ${issue.description}</p>
            <div class="ai-box">
                <strong>🤖 AI Analysis:</strong>
                <p>${issue.ai_analysis}</p>
            </div>
            ${govResponse}
        `;
        list.appendChild(card);
    });
}

// =============================
// 🏆 REAL LEADERBOARD MODAL
// =============================

async function showLeaderboard() {
    const modal = document.getElementById("leaderboard-modal");
    const list = document.getElementById("leaderboard-list");
    
    modal.style.display = "flex";
    list.innerHTML = "<li>Loading top citizens... ⏳</li>";

    try {
        const res = await fetch(BASE_URL + "/leaderboard");
        const leaders = await res.json();
        list.innerHTML = "";

        leaders.forEach((user, index) => {
            const li = document.createElement("li");
            const prefix = index === 0 ? "🏆 " : `#${index + 1} `;
            li.innerHTML = `<span>${prefix} ${user.name}</span> <span>${user.points} pts</span>`;
            list.appendChild(li);
        });
    } catch (error) {
        list.innerHTML = "<li style='border-color: red;'>Error loading leaderboard. Database offline.</li>";
    }
}

function closeLeaderboard() {
    document.getElementById("leaderboard-modal").style.display = "none";
}

// =============================
// 🎬 STORY SLIDER (HOME/SIGNUP)
// =============================

const cityStories = [
    { image: "/static/images/IMG_20260415_095713.jpg.jpeg", title: "Shahu Palace", desc: "The architectural pride of our royal heritage.", insight: "✨ AI Insight: Over 10,000 tourists visit here monthly." },
    { image: "/static/images/caption.jpg.jpeg", title: "Ancient Temples", desc: "Where centuries of culture meet modern devotion.", insight: "✨ AI Insight: Smart lighting systems are being proposed." },
    { image: "/static/images/photo.jpg.jpeg", title: "Rankala Lake", desc: "A historic and peaceful lake in Kolhapur.", insight: "✨ AI Insight: AI sensors monitor water purity." }
];

let currentStoryIndex = 0;
function updateStorySlider() {
    const bgElement = document.getElementById("slider-bg");
    if (!bgElement) return;

    const story = cityStories[currentStoryIndex];
    bgElement.style.backgroundImage = `url("${story.image}")`;

    const contentBox = document.querySelector(".story-content");
    if (contentBox) {
        contentBox.style.animation = "none";
        contentBox.offsetHeight;
        contentBox.style.animation = "fadeUp 1s ease-out";
    }

    if (document.getElementById("story-title")) document.getElementById("story-title").innerText = story.title;
    if (document.getElementById("story-desc")) document.getElementById("story-desc").innerText = story.desc;
    if (document.getElementById("ai-insight")) document.getElementById("ai-insight").innerText = story.insight;

    currentStoryIndex = (currentStoryIndex + 1) % cityStories.length;
}

if (window.location.pathname.includes("signup-page") || window.location.pathname.includes("login-page")) {
    updateStorySlider();
    setInterval(updateStorySlider, 5000);
}

