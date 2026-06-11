let currentStep = 1;
const totalSteps = 3;

const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const submitBtn = document.getElementById("submitBtn");
const stepDots = document.querySelectorAll("#stepDots div");
const stepCounter = document.getElementById("stepCounter");

const inputs = {
  name: document.getElementById("regName"),
  age: document.getElementById("regAge"),
  phone: document.getElementById("regPhone"),
  email: document.getElementById("regEmail"),
  pass: document.getElementById("regPass"),
  confirm: document.getElementById("regConfirm"),
};

const phoneRegex = /^\d{3}-\d{3}-\d{5}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateStep(step) {
  if (step === 1) {
    const isNameValid = inputs.name.value.length > 2;
    const isAgeValid = inputs.age.value > 0 && inputs.age.value < 150;
    const isPhoneValid = phoneRegex.test(inputs.phone.value);

    toggleValidationUI(inputs.name, isNameValid);
    toggleValidationUI(inputs.age, isAgeValid);
    toggleValidationUI(inputs.phone, isPhoneValid);

    return isNameValid && isAgeValid && isPhoneValid;
  }
  if (step === 2) {
    const isEmailValid = emailRegex.test(inputs.email.value);
    const isPassValid = inputs.pass.value.length >= 6;
    const isMatch =
      inputs.pass.value === inputs.confirm.value && inputs.confirm.value !== "";

    toggleValidationUI(inputs.email, isEmailValid);
    toggleValidationUI(inputs.pass, isPassValid);
    toggleValidationUI(inputs.confirm, isMatch);

    return isEmailValid && isPassValid && isMatch;
  }
  return true;
}

function toggleValidationUI(el, isValid) {
  if (el.value === "") {
    el.classList.remove("valid-glow", "invalid-glow");
    return;
  }
  if (isValid) {
    el.classList.add("valid-glow");
    el.classList.remove("invalid-glow");
  } else {
    el.classList.add("invalid-glow");
    el.classList.remove("valid-glow");
  }
}

function updateStepUI() {
  document
    .querySelectorAll(".step-content")
    .forEach((s) => s.classList.add("hidden"));
  document.getElementById(`step${currentStep}`).classList.remove("hidden");

  stepDots.forEach((dot) => {
    const stepIdx = parseInt(dot.dataset.step);
    if (stepIdx <= currentStep) {
      dot.classList.remove("bg-outline-variant");
      dot.classList.add("bg-primary");
    } else {
      dot.classList.remove("bg-primary");
      dot.classList.add("bg-outline-variant");
    }
  });

  stepCounter.textContent = `Step 0${currentStep} / 03`;

  prevBtn.disabled = currentStep === 1;
  if (currentStep === totalSteps) {
    nextBtn.classList.add("hidden");
    submitBtn.classList.remove("hidden");
    populateSummary();
  } else {
    nextBtn.classList.remove("hidden");
    submitBtn.classList.add("hidden");
  }
}

function populateSummary() {
  document.getElementById("sumName").textContent =
    inputs.name.value || "Undefined";
  document.getElementById("sumAge").textContent =
    inputs.age.value || "Undefined";
  document.getElementById("sumPhone").textContent =
    inputs.phone.value || "Undefined";
  document.getElementById("sumEmail").textContent =
    inputs.email.value || "Undefined";
}

inputs.pass.addEventListener("input", () => {
  const val = inputs.pass.value;
  const bar = document.getElementById("passStrengthBar");
  const txt = document.getElementById("passStrengthText");

  let score = 0;
  if (val.length > 5) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;

  bar.className = "h-full transition-all duration-300 ";
  if (val === "") {
    bar.style.width = "0%";
    txt.textContent = "Strength: Undefined";
    txt.className =
      "text-[9px] font-bold uppercase mt-2 block tracking-widest text-on-surface-variant";
  } else if (score < 2) {
    bar.style.width = "33%";
    bar.classList.add("bg-error");
    txt.textContent = "Strength: Weak";
    txt.className =
      "text-[9px] font-bold uppercase mt-2 block tracking-widest text-error";
  } else if (score < 4) {
    bar.style.width = "66%";
    bar.classList.add("bg-primary");
    txt.textContent = "Strength: Moderate";
    txt.className =
      "text-[9px] font-bold uppercase mt-2 block tracking-widest text-primary";
  } else {
    bar.style.width = "100%";
    bar.classList.add("bg-primary");
    txt.textContent = "Strength: Robust";
    txt.className =
      "text-[9px] font-bold uppercase mt-2 block tracking-widest text-primary font-bold";
  }
});

nextBtn.addEventListener("click", () => {
  if (validateStep(currentStep)) {
    currentStep++;
    updateStepUI();
  }
});

prevBtn.addEventListener("click", () => {
  currentStep--;
  updateStepUI();
});

function saveRegistry() {
  const registry = {
    id: "OBS-" + Math.random().toString(36).substr(2, 4).toUpperCase(),
    name: inputs.name.value,
    age: inputs.age.value,
    phone: inputs.phone.value,
    email: inputs.email.value,
    timestamp: new Date().toLocaleTimeString(),
  };

  let buffer = JSON.parse(localStorage.getItem("obsidian_registry") || "[]");
  buffer.unshift(registry);
  localStorage.setItem("obsidian_registry", JSON.stringify(buffer));

  currentStep = 1;
  Object.values(inputs).forEach((i) => {
    i.value = "";
    i.classList.remove("valid-glow", "invalid-glow");
  });
  updateStepUI();
  renderTable();
}

window.deleteRegistry = function (id) {
  let buffer = JSON.parse(localStorage.getItem("obsidian_registry") || "[]");
  buffer = buffer.filter((item) => item.id !== id);
  localStorage.setItem("obsidian_registry", JSON.stringify(buffer));
  renderTable();
};

function renderTable() {
  const buffer = JSON.parse(localStorage.getItem("obsidian_registry") || "[]");
  const tableBody = document.getElementById("registryTableBody");
  const emptyState = document.getElementById("emptyState");
  const countLabel = document.getElementById("registryCount");

  countLabel.textContent = `Count: ${buffer.length}`;
  tableBody.innerHTML = "";

  if (buffer.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
    buffer.forEach((item) => {
      const row = document.createElement("tr");
      row.className = "hover:bg-surface-container-low transition-colors group";
      row.innerHTML = `
                    <td class="p-4 text-[10px] font-bold text-primary tracking-widest">${item.id}</td>
                    <td class="p-4 text-sm font-bold text-on-surface">${item.name}</td>
                    <td class="p-4 text-sm text-on-surface-variant truncate max-w-[150px]">${item.email}</td>
                    <td class="p-4 text-sm font-medium text-on-surface-variant">${item.phone}</td>
                    <td class="p-4 text-right">
                        <button onclick="deleteRegistry('${item.id}')" class="text-on-surface-variant hover:text-error transition-all active:scale-90">
                            <span class="material-symbols-outlined text-lg" data-icon="close">close</span>
                        </button>
                    </td>
                `;
      tableBody.appendChild(row);
    });
  }
}

submitBtn.addEventListener("click", saveRegistry);

inputs.phone.addEventListener("input", (e) => {
  let x = e.target.value
    .replace(/\D/g, "")
    .match(/(\d{0,3})(\d{0,3})(\d{0,5})/);
  e.target.value = !x[2] ? x[1] : x[1] + "-" + x[2] + (x[3] ? "-" + x[3] : "");
  toggleValidationUI(inputs.phone, phoneRegex.test(e.target.value));
});

renderTable();
updateStepUI();
