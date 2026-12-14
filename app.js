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
  setDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = id => document.getElementById(id);

let mode = "Books";
let price = 998;
let stream = "Arts";
let qs = [], qi = 0, score = 0;

function msg(s) {
  $("authMsg").textContent = s;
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
    const result = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", result.user.uid), {
      email,
      phone,
      role: "student",
      createdAt: new Date()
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
    msg("Password Reset Link ଆପଣଙ୍କ Email କୁ ପଠାଯାଇଛି।");
  } catch (e) {
    msg("Error: " + e.code);
  }
};

// Authentication State
onAuthStateChanged(auth, async user => {
  if (user) {
    $("login").classList.remove("active");
    $("nav").hidden = false;
    $("logoutBtn").hidden = false;
    go("home");

    $("userPhone").textContent = user.email || "Student";

    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        const d = snap.data();
        $("userPhone").textContent = d.phone || d.email || "Student";
        if (d.role === "admin") {
          $("memberTag").textContent = "Admin";
        }
      }
    } catch (e) {
      console.warn(e);
    }
  } else {
    $("nav").hidden = true;
    $("logoutBtn").hidden = true;
    document.querySelectorAll(".page").forEach(p =>
      p.classList.remove("active")
    );
    $("login").classList.add("active");
  }
});

window.logout = () => signOut(auth);

window.go = (id, btn) => {
  document.querySelectorAll(".page").forEach(p =>
    p.classList.remove("active")
  );
  $(id).classList.add("active");

  document.querySelectorAll(".nav").forEach(n =>
    n.classList.remove("active")
  );

  if (btn) btn.classList.add("active");
  else {
    const idx = ["home", "course", "exam", "books", "profile"].indexOf(id);
    if (idx >= 0) document.querySelectorAll(".nav")[idx].classList.add("active");
  }

  window.scrollTo(0, 0);
};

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

window.modal = (t, b) => {
  $("modalTitle").textContent = t;
  $("modalBody").innerHTML = b;
  $("modal").classList.add("show");
};

window.closeModal = () => $("modal").classList.remove("show");

window.social = () =>
  modal("Social Media", "YouTube, Telegram ଓ WhatsApp ଲିଙ୍କ୍ ଶୀଘ୍ର ଯୋଡ଼ାଯିବ।");

window.adminInfo = () =>
  modal("Admin Access", "Admin ଅଧିକାର କେବଳ ସୁରକ୍ଷିତ server-side setup ଦ୍ୱାରା ଦିଆଯିବ।");

const data = {
  Arts: [
    ["MIL Odia", "📜"], ["English", "📘"], ["Education", "🎓"],
    ["Political Science", "🏛️"], ["History", "🏺"],
    ["Optional Odia", "📝"], ["Logic", "🧠"], ["Sociology", "👥"],
    ["Psychology", "💭"], ["Geography", "🌍"],
    ["Economics", "📈"], ["IT", "💻"]
  ],
  Science: [
    ["MIL Odia", "📜"], ["English", "📘"], ["Physics", "⚛️"],
    ["Chemistry", "🧪"], ["Mathematics", "📐"],
    ["Biology", "🧬"], ["Computer Science", "💻"]
  ],
  Commerce: [
    ["MIL Odia", "📜"], ["English", "📘"], ["Accountancy", "🧮"],
    ["Business Studies", "🏢"], ["Economics", "📈"],
    ["Business Mathematics", "📊"]
  ],
  "10th": [
    ["MIL Odia", "📜"], ["English", "📘"], ["Mathematics", "📐"],
    ["General Science", "🔬"], ["Social Science", "🌍"],
    ["Sanskrit", "📖"]
  ]
};

function renderStreams() {
  $("streams").innerHTML = ["Arts", "Science", "Commerce", "10th"]
    .map(s => `<button class="pill ${s === stream ? "active" : ""}"
    onclick="selectStream('${s}')">${s}</button>`).join("");
}

window.selectStream = s => {
  stream = s;
  renderStreams();
  $("subjectTitle").textContent = s + " ବିଷୟ";
  $("subjects").innerHTML = data[s].map(([n, e]) =>
    `<button class="card subject" onclick="modal('${n}','${n} ପାଇଁ ପାଠ୍ୟ ସାମଗ୍ରୀ ଶୀଘ୍ର ଯୋଡ଼ାଯିବ।')">
    <span>${e}</span><b>${n}</b></button>`
  ).join("");
};

const features = [
  "Chapter-wise MCQs",
  "2 & 3 Mark Questions",
  "Handwritten & Cartoon Notes",
  "Last 5 Years PYQs",
  "2D Animated Video Classes",
  "VST Practice"
];

$("courses").innerHTML = ["Arts", "Science", "Commerce", "10th"]
  .map(s => `<div class="card">
  <div class="row"><b>${s} Batch</b><span class="tag">2026–27</span></div>
  <p class="muted">Board Exam 2027 Preparation</p>
  <button class="btn green wide" onclick="modal('${s} Batch','Course materials ଶୀଘ୍ର ଯୋଡ଼ାଯିବ।')">View Course</button>
  </div>`).join("");

$("features").innerHTML = features.map(f =>
  `<div class="accordion"><details><summary>${f}</summary>
  <p class="muted">${f} learning material ଯୋଡ଼ାଯିବ।</p></details></div>`
).join("");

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
    $("examArea").innerHTML = `<p>ପରୀକ୍ଷା ସମାପ୍ତ। ସ୍କୋର ${score}/${qs.length}</p>`;
    return;
  }

  const q = qs[qi];
  $("examArea").innerHTML = `<div class="card">
  <p class="muted">ପ୍ରଶ୍ନ ${qi + 1}/${qs.length}</p>
  <b>${q[0]}</b>
  ${q[1].map((a, i) =>
    `<button class="field" onclick="answerQ(${i})">${"ABC"[i]}. ${a}</button>`
  ).join("")}
  </div>`;
}

window.answerQ = i => {
  if (i === qs[qi][2]) score++;
  qi++;
  showQ();
};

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
    .map(n => `<div class="card row">
    <div><b>${n}</b><p class="muted">${mode}</p></div>
    <button class="btn green" onclick="modal('${n}','ଏହି ${mode} PDF ଶୀଘ୍ର ଯୋଡ଼ାଯିବ।')">ଖୋଲନ୍ତୁ</button>
    </div>`).join("");
};

window.applyPromo = () => {
  if ($("promo").value.trim().toUpperCase() === "SOMYA100") {
    price = 898;
    $("price").textContent = "₹898";
    $("promoMsg").textContent = "₹100 ରିହାତି ଲାଗୁ ହେଲା।";
  } else {
    $("promoMsg").textContent = "Promo Code ଠିକ୍ ନୁହେଁ।";
  }
};

renderStreams();
selectStream("Arts");
renderBooks();
