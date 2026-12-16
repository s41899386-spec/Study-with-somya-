import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  getDocs,
  collection,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

// Firebase Setup
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = id => document.getElementById(id);

// ଏଠାରେ ନିଜର ପୁରୁଣା Admin UID ବସାଅ
const ADMIN_UID = "7slUnzsQQ9UcXBeEMfsilRJAU4I3";

let currentUser = null;
let isAdmin = false;
let mode = "Books";
let price = 998;
let stream = "Arts";
let qs = [], qi = 0, score = 0;

// Helper
function msg(s) {
  $("authMsg").textContent = s;
}

function safe(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

// Registration
window.register = async () => {
  const email = $("email").value.trim();
  const password = $("password").value;
  const phone = $("phone").value.trim();

  if (!email || password.length < 6) {
    msg("ଠିକ୍ Email ଓ ଅତିକମରେ 6 ଅଙ୍କର Password ଦିଅନ୍ତୁ।");
    return;
  }

  try {
    msg("Account ତିଆରି ହେଉଛି...");

    const result = await createUserWithEmailAndPassword(
      auth, email, password
    );

    await setDoc(doc(db, "users", result.user.uid), {
      email,
      phone,
      role: "student",
      createdAt: serverTimestamp()
    });

    msg("Registration ସଫଳ!");
  } catch (e) {
    msg("Error: " + e.code);
  }
};

// Login
window.login = async () => {
  const email = $("email").value.trim();
  const password = $("password").value;

  if (!email || !password) {
    msg("Email ଓ Password ଦିଅନ୍ତୁ।");
    return;
  }

  try {
    msg("Login ହେଉଛି...");
    await signInWithEmailAndPassword(auth, email, password);
    msg("Login ସଫଳ!");
  } catch (e) {
    msg("Login Error: " + e.code);
  }
};

// Forgot Password
window.forgotPassword = async () => {
  const email = $("email").value.trim();

  if (!email) {
    msg("ପ୍ରଥମେ Email ଦିଅନ୍ତୁ।");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    msg("Password Reset Link Email କୁ ପଠାଯାଇଛି।");
  } catch (e) {
    msg("Error: " + e.code);
  }
};

// Authentication
onAuthStateChanged(auth, async user => {
  currentUser = user;
  isAdmin = !!user && user.uid === ADMIN_UID;

  if (user) {
    $("login").classList.remove("active");
    $("nav").hidden = false;
    $("logoutBtn").hidden = false;

    $("userPhone").textContent = user.email || "Student";
    $("memberTag").textContent = isAdmin ? "Admin" : "Free Member";

    try {
      const snap = await getDoc(doc(db, "users", user.uid));

      if (snap.exists()) {
        const d = snap.data();
        $("userPhone").textContent = d.email || user.email || "Student";
      }
    } catch (e) {
      console.warn("Profile Error:", e);
    }

    go("home");
    loadHomeNotices();

  } else {
    isAdmin = false;
    $("nav").hidden = true;
    $("logoutBtn").hidden = true;

    document.querySelectorAll(".page").forEach(p =>
      p.classList.remove("active")
    );

    $("login").classList.add("active");
  }
});

window.logout = () => signOut(auth);

// Navigation
window.go = (id, btn) => {
  if (id === "admin" && !isAdmin) {
    modal("Access Denied", "ଏହି Admin Panel କେବଳ ଅନୁମୋଦିତ Admin ପାଇଁ।");
    return;
  }

  document.querySelectorAll(".page").forEach(p =>
    p.classList.remove("active")
  );

  $(id).classList.add("active");

  document.querySelectorAll(".nav").forEach(n =>
    n.classList.remove("active")
  );

  if (btn) {
    btn.classList.add("active");
  } else {
    const idx = ["home", "course", "exam", "books", "profile"].indexOf(id);
    if (idx >= 0) {
      document.querySelectorAll(".nav")[idx].classList.add("active");
    }
  }

  window.scrollTo(0, 0);
};

// Theme
window.theme = () => {
  document.body.classList.toggle("dark");

  const d = document.body.classList.contains("dark");
  $("themeBtn").textContent = d ? "☀️" : "🌙";

  localStorage.setItem("swsDark", d ? "1" : "0");
};

if (localStorage.getItem("swsDark") === "1") {
  document.body.classList.add("dark");
  $("themeBtn").textContent = "☀️";
}

// Modal
window.modal = (t, b) => {
  $("modalTitle").textContent = t;
  $("modalBody").innerHTML = b;
  $("modal").classList.add("show");
};

window.closeModal = () => {
  $("modal").classList.remove("show");
};

window.social = () => {
  modal("Social Media", "YouTube, Telegram ଓ WhatsApp ଲିଙ୍କ୍ ଶୀଘ୍ର ଯୋଡ଼ାଯିବ।");
};

// Admin Panel
window.adminInfo = async () => {
  if (!currentUser || !isAdmin) {
    modal("Admin Access", "ତୁମର Account କୁ Admin Permission ଦିଆଯାଇନାହିଁ।");
    return;
  }

  go("admin");
  await loadAdmin();
};

window.loadAdmin = async () => {
  if (!isAdmin) return;

  $("admin").innerHTML = `
    <h2>Admin Dashboard 👑</h2>

    <div class="card">
      <b>Welcome Admin</b>
      <p class="muted">${safe(currentUser.email)}</p>
      <button class="btn outline wide" onclick="loadAdmin()">Refresh Dashboard</button>
    </div>

    <div class="card">
      <h3>📢 Publish Notice</h3>
      <input id="noticeTitle" class="field" placeholder="Notice Title">
      <textarea id="noticeMessage" class="field" placeholder="Notice Details"></textarea>
      <button class="btn green wide" onclick="addNotice()">Publish Notice</button>
    </div>

    <div class="card">
      <h3>🎓 Add Course</h3>
      <input id="courseName" class="field" placeholder="Course Name">
      <input id="courseYear" class="field" placeholder="Batch Year">
      <button class="btn green wide" onclick="addCourse()">Add Course</button>
    </div>

    <div class="card">
      <h3>📝 Add MCQ</h3>
      <input id="mcqSubject" class="field" placeholder="Subject">
      <textarea id="mcqQuestion" class="field" placeholder="Question"></textarea>
      <input id="mcqA" class="field" placeholder="Option A">
      <input id="mcqB" class="field" placeholder="Option B">
      <input id="mcqC" class="field" placeholder="Option C">
      <input id="mcqD" class="field" placeholder="Option D">

      <label>Correct Answer</label>
      <select id="mcqCorrect" class="field">
        <option value="0">Option A</option>
        <option value="1">Option B</option>
        <option value="2">Option C</option>
        <option value="3">Option D</option>
      </select>

      <button class="btn green wide" onclick="addMCQ()">Save MCQ</button>
    </div>

    <div class="card">
      <h3>📚 Add Study Material</h3>
      <input id="materialTitle" class="field" placeholder="PDF Title">
      <input id="materialSubject" class="field" placeholder="Subject">
      <input id="materialURL" class="field" type="url" placeholder="PDF Link">
      <button class="btn green wide" onclick="addMaterial()">Add Material</button>
    </div>

    <div class="card">
      <h3>👨‍🎓 Student List</h3>
      <button class="btn outline wide" onclick="showStudents()">View Students</button>
      <div id="studentList"></div>
    </div>

    <div class="card">
      <h3>🏆 Exam Results</h3>
      <button class="btn outline wide" onclick="showResults()">View Results</button>
      <div id="resultList"></div>
    </div>

    <div class="card">
      <h3>📋 Published Notices</h3>
      <button class="btn outline wide" onclick="showNotices()">View Notices</button>
      <div id="noticeList"></div>
    </div>
  `;
};

// Admin write helper
async function adminAdd(collectionName, data) {
  if (!currentUser || !isAdmin) {
    throw new Error("Admin permission ନାହିଁ।");
  }

  await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    createdBy: currentUser.uid
  });
}

// Publish Notice
window.addNotice = async () => {
  const title = $("noticeTitle").value.trim();
  const message = $("noticeMessage").value.trim();

  if (!title || !message) {
    alert("Notice Title ଓ Details ଲେଖନ୍ତୁ।");
    return;
  }

  try {
    await adminAdd("notices", { title, message });

    alert("Notice Publish ସଫଳ!");

    $("noticeTitle").value = "";
    $("noticeMessage").value = "";

    await showNotices();
    await loadHomeNotices();

  } catch (e) {
    alert("Error: " + e.message);
  }
};

// Add Course
window.addCourse = async () => {
  const name = $("courseName").value.trim();
  const year = $("courseYear").value.trim();

  if (!name || !year) {
    alert("Course Name ଓ Year ଦିଅନ୍ତୁ।");
    return;
  }

  try {
    await adminAdd("courses", { name, year });
    alert("Course Add ହୋଇଗଲା!");

    $("courseName").value = "";
    $("courseYear").value = "";
  } catch (e) {
    alert("Error: " + e.message);
  }
};

// Add MCQ
window.addMCQ = async () => {
  const subject = $("mcqSubject").value.trim();
  const question = $("mcqQuestion").value.trim();

  const options = [
    $("mcqA").value.trim(),
    $("mcqB").value.trim(),
    $("mcqC").value.trim(),
    $("mcqD").value.trim()
  ];

  const correctIndex = Number($("mcqCorrect").value);

  if (!subject || !question || options.some(x => !x)) {
    alert("ସମସ୍ତ MCQ Field ପୂରଣ କରନ୍ତୁ।");
    return;
  }

  try {
    await adminAdd("questions", {
      subject,
      question,
      options,
      correctIndex
    });

    alert("MCQ Save ହୋଇଗଲା!");

    $("mcqSubject").value = "";
    $("mcqQuestion").value = "";
    ["mcqA", "mcqB", "mcqC", "mcqD"].forEach(id => $(id).value = "");

  } catch (e) {
    alert("Error: " + e.message);
  }
};

// Add Study Material
window.addMaterial = async () => {
  const title = $("materialTitle").value.trim();
  const subject = $("materialSubject").value.trim();
  const url = $("materialURL").value.trim();

  if (!title || !subject || !url || !/^https:\/\//i.test(url)) {
    alert("Title, Subject ଓ ସଠିକ୍ HTTPS PDF Link ଦିଅନ୍ତୁ।");
    return;
  }

  try {
    await adminAdd("materials", { title, subject, url });

    alert("Study Material Add ହୋଇଗଲା!");

    $("materialTitle").value = "";
    $("materialSubject").value = "";
    $("materialURL").value = "";

  } catch (e) {
    alert("Error: " + e.message);
  }
};

// Student List
window.showStudents = async () => {
  if (!isAdmin) return;

  const box = $("studentList");
  box.textContent = "Loading...";

  try {
    const snap = await getDocs(collection(db, "users"));

    box.innerHTML = snap.empty
      ? "<p>କୌଣସି Student ମିଳିଲେ ନାହିଁ।</p>"
      : snap.docs.map(d => {
          const u = d.data();

          return `<div class="card">
            <b>${safe(u.email || "No Email")}</b>
            <p class="muted">${safe(u.phone || "Mobile not added")}</p>
          </div>`;
        }).join("");

  } catch (e) {
    box.textContent = "Student List Error: " + e.message;
  }
};

// Exam Results
window.showResults = async () => {
  if (!isAdmin) return;

  const box = $("resultList");
  box.textContent = "Loading...";

  try {
    const snap = await getDocs(collection(db, "results"));

    box.innerHTML = snap.empty
      ? "<p>ଏପର୍ଯ୍ୟନ୍ତ Result ନାହିଁ।</p>"
      : snap.docs.map(d => {
          const r = d.data();

          return `<div class="card">
            <b>${safe(r.subject || "Exam")}</b>
            <p>Marks: ${safe(r.marks ?? "-")}</p>
            <p class="muted">Student UID: ${safe(r.userId || "-")}</p>
          </div>`;
        }).join("");

  } catch (e) {
    box.textContent = "Result Error: " + e.message;
  }
};

// Admin Published Notices
window.showNotices = async () => {
  if (!isAdmin) return;

  const box = $("noticeList");
  box.textContent = "Loading...";

  try {
    const snap = await getDocs(collection(db, "notices"));

    box.innerHTML = snap.empty
      ? "<p>କୌଣସି Notice ନାହିଁ।</p>"
      : snap.docs.map(d => {
          const n = d.data();

          return `<div class="card">
            <b>${safe(n.title || "")}</b>
            <p>${safe(n.message || "")}</p>
          </div>`;
        }).join("");

  } catch (e) {
    box.textContent = "Notice Error: " + e.message;
  }
};

// Home Page Notice Board
window.loadHomeNotices = async () => {
  const box = $("homeNoticeList");

  if (!box || !currentUser) return;

  box.innerHTML = '<p class="muted">Notice ଲୋଡ୍ ହେଉଛି...</p>';

  try {
    const snap = await getDocs(collection(db, "notices"));

    if (snap.empty) {
      box.innerHTML = '<p class="muted">ବର୍ତ୍ତମାନ କୌଣସି Notice ନାହିଁ।</p>';
      return;
    }

    const notices = snap.docs.map(d => d.data());

    notices.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() || 0;
      const tb = b.createdAt?.toMillis?.() || 0;
      return tb - ta;
    });

    box.innerHTML = notices.map(n => `
      <div class="notice-item">
        <b>📢 ${safe(n.title || "Notice")}</b>
        <p>${safe(n.message || "")}</p>
      </div>
    `).join("");

  } catch (e) {
    console.error("Home Notice Error:", e);

    box.innerHTML =
      '<p class="muted">Notice ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।</p>';
  }
};

// Subjects
const data = {
  Arts: [
    ["MIL Odia", "📜"],
    ["English", "📘"],
    ["Education", "🎓"],
    ["Political Science", "🏛️"],
    ["History", "🏺"],
    ["Optional Odia", "📝"],
    ["Logic", "🧠"],
    ["Sociology", "👥"],
    ["Psychology", "💭"],
    ["Geography", "🌍"],
    ["Economics", "📈"],
    ["IT", "💻"]
  ],

  Science: [
    ["MIL Odia", "📜"],
    ["English", "📘"],
    ["Physics", "⚛️"],
    ["Chemistry", "🧪"],
    ["Mathematics", "📐"],
    ["Biology", "🧬"],
    ["Computer Science", "💻"]
  ],

  Commerce: [
    ["MIL Odia", "📜"],
    ["English", "📘"],
    ["Accountancy", "🧮"],
    ["Business Studies", "🏢"],
    ["Economics", "📈"],
    ["Business Mathematics", "📊"]
  ],

  "10th": [
    ["MIL Odia", "📜"],
    ["English", "📘"],
    ["Mathematics", "📐"],
    ["General Science", "🔬"],
    ["Social Science", "🌍"],
    ["Sanskrit", "📖"]
  ]
};

function renderStreams() {
  $("streams").innerHTML = ["Arts", "Science", "Commerce", "10th"]
    .map(s => `
      <button class="pill ${s === stream ? "active" : ""}"
      onclick="selectStream('${s}')">${s}</button>
    `).join("");
}

window.selectStream = s => {
  stream = s;
  renderStreams();

  $("subjectTitle").textContent = s + " ବିଷୟ";

  $("subjects").innerHTML = data[s].map(([n, e]) => `
    <button class="card subject"
      onclick="modal('${n}','${n} ପାଇଁ ପାଠ୍ୟ ସାମଗ୍ରୀ ଶୀଘ୍ର ଯୋଡ଼ାଯିବ।')">
      <span>${e}</span>
      <b>${n}</b>
    </button>
  `).join("");
};

// Courses
const features = [
  "Chapter-wise MCQs",
  "2 & 3 Mark Questions",
  "Handwritten & Cartoon Notes",
  "Last 5 Years PYQs",
  "2D Animated Video Classes",
  "VST Practice"
];

$("courses").innerHTML = ["Arts", "Science", "Commerce", "10th"]
  .map(s => `
    <div class="card">
      <div class="row">
        <b>${s} Batch</b>
        <span class="tag">2026–27</span>
      </div>
      <p class="muted">Board Exam 2027 Preparation</p>
      <button class="btn green wide"
        onclick="modal('${s} Batch','Course materials ଶୀଘ୍ର ଯୋଡ଼ାଯିବ।')">
        View Course
      </button>
    </div>
  `).join("");

$("features").innerHTML = features.map(f => `
  <div class="accordion">
    <details>
      <summary>${f}</summary>
      <p class="muted">${f} learning material ଯୋଡ଼ାଯିବ।</p>
    </details>
  </div>
`).join("");

// Practice Exam
window.startExam = () => {
  qs = [
    ["ଓଡ଼ିଶାର ରାଜଧାନୀ କ'ଣ?", ["କଟକ", "ଭୁବନେଶ୍ୱର", "ପୁରୀ"], 1],
    ["କୋଷର Powerhouse କାହାକୁ କୁହାଯାଏ?", ["Nucleus", "Mitochondria", "Ribosome"], 1],
    ["ଭାରତର ସମ୍ବିଧାନ କେବେ କାର୍ଯ୍ୟକାରୀ ହେଲା?", ["୧୯୪୭", "୧୯୫୦", "୧୯୫୨"], 1]
  ];

  qi = 0;
  score = 0;
  showQ();
};

function showQ() {
  if (qi >= qs.length) {
    $("examArea").innerHTML =
      `<p>ପରୀକ୍ଷା ସମାପ୍ତ। ସ୍କୋର ${score}/${qs.length}</p>`;
    return;
  }

  const q = qs[qi];

  $("examArea").innerHTML = `
    <div class="card">
      <p class="muted">ପ୍ରଶ୍ନ ${qi + 1}/${qs.length}</p>
      <b>${q[0]}</b>
      ${q[1].map((a, i) => `
        <button class="field" onclick="answerQ(${i})">
          ${"ABC"[i]}. ${a}
        </button>
      `).join("")}
    </div>
  `;
}

window.answerQ = i => {
  if (i === qs[qi][2]) score++;
  qi++;
  showQ();
};

// Books and PYQ
window.bookMode = m => {
  mode = m;

  $("booksTab").classList.toggle("active", m === "Books");
  $("pyqTab").classList.toggle("active", m === "PYQ");

  renderBooks();
};

window.renderBooks = () => {
  const all = [...new Set(Object.values(data).flat().map(x => x[0]))];
  const q = $("bookSearch").value.toLowerCase();

  $("bookList").innerHTML = all
    .filter(n => n.toLowerCase().includes(q))
    .map(n => `
      <div class="card row">
        <div>
          <b>${n}</b>
          <p class="muted">${mode}</p>
        </div>
        <button class="btn green"
          onclick="modal('${n}','ଏହି ${mode} PDF ଶୀଘ୍ର ଯୋଡ଼ାଯିବ।')">
          ଖୋଲନ୍ତୁ
        </button>
      </div>
    `).join("");
};

// Promo
window.applyPromo = () => {
  if ($("promo").value.trim().toUpperCase() === "SOMYA100") {
    price = 898;
    $("price").textContent = "₹898";
    $("promoMsg").textContent = "₹100 ରିହାତି ଲାଗୁ ହେଲା।";
  } else {
    $("promoMsg").textContent = "Promo Code ଠିକ୍ ନୁହେଁ।";
  }
};

// Initial Render
renderStreams();
selectStream("Arts");
renderBooks();
   
