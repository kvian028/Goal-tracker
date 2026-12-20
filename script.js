const defaultGoals = [
  { id: 1, name: "Goal 1", current: 0, target: 500, color: "#4f46e5" }
];

let goals = JSON.parse(localStorage.getItem("multi_goals")) || defaultGoals;
let activeGoalId = parseInt(localStorage.getItem("active_goal_id"), 10) || goals[0].id;
let inputString = "0";
let modalMode = "new";

const goalTabs = document.getElementById("goalTabs");
const goalNameDisplay = document.getElementById("goalNameDisplay");
const currentText = document.getElementById("currentText");
const goalText = document.getElementById("goalText");
const barFill = document.getElementById("barFill");
const percentText = document.getElementById("percentText");
const calcDisplay = document.getElementById("calcDisplay");
const colorPicker = document.getElementById("colorPicker");
const completedBadge = document.getElementById("completedBadge");
const deleteGoalBtn = document.getElementById("deleteGoalBtn");

const goalModal = document.getElementById("goalModal");
const modalTitle = document.getElementById("modalTitle");
const modalNameInput = document.getElementById("modalNameInput");
const modalTargetInput = document.getElementById("modalTargetInput");
const modalStartInput = document.getElementById("modalStartInput");
const startingField = document.getElementById("startingField");

function getActiveGoal() {
  return goals.find((g) => g.id === activeGoalId) || goals[0];
}

function saveState() {
  localStorage.setItem("multi_goals", JSON.stringify(goals));
  localStorage.setItem("active_goal_id", activeGoalId);
}

function formatNumber(num) {
  return Number.isInteger(num)
    ? num.toLocaleString()
    : num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function applyThemeColor(hex) {
  document.documentElement.style.setProperty("--bar-fill", hex);
  colorPicker.value = hex;
}

function renderTabs() {
  goalTabs.innerHTML = "";
  goals.forEach((goal) => {
    const isDone = goal.current >= goal.target && goal.target > 0;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "goal-pill" + (goal.id === activeGoalId ? " active" : "");
    btn.textContent = (isDone ? "✓ " : "") + `${goal.name} (${formatNumber(goal.target)})`;
    btn.addEventListener("click", () => {
      activeGoalId = goal.id;
      inputString = "0";
      updateUI();
    });
    goalTabs.appendChild(btn);
  });

  const addNewBtn = document.createElement("button");
  addNewBtn.type = "button";
  addNewBtn.className = "goal-pill new-goal-btn";
  addNewBtn.textContent = "+ New Goal";
  addNewBtn.addEventListener("click", () => openModal("new"));
  goalTabs.appendChild(addNewBtn);
}

function updateUI() {
  const goal = getActiveGoal();
  activeGoalId = goal.id;

  applyThemeColor(goal.color || "#4f46e5");
  renderTabs();

  goalNameDisplay.textContent = goal.name;
  currentText.textContent = formatNumber(goal.current);
  goalText.textContent = formatNumber(goal.target);
  calcDisplay.textContent = inputString;

  const rawPercent = goal.target > 0 ? (goal.current / goal.target) * 100 : 0;
  const clampedPercent = Math.min(Math.max(rawPercent, 0), 100);

  barFill.style.width = clampedPercent + "%";
  percentText.textContent = "%" + clampedPercent.toFixed(2);

  const safeLeft = Math.min(Math.max(clampedPercent, 8), 92);
  percentText.style.left = safeLeft + "%";

  completedBadge.classList.toggle("show", goal.current >= goal.target && goal.target > 0);
  deleteGoalBtn.style.display = goals.length > 1 ? "inline-block" : "none";

  saveState();
}

colorPicker.addEventListener("input", (e) => {
  const goal = getActiveGoal();
  goal.color = e.target.value;
  applyThemeColor(goal.color);
  saveState();
});

document.querySelectorAll("[data-num]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const digit = btn.dataset.num;
    if (inputString === "0") {
      inputString = digit;
    } else if (inputString.length < 12) {
      inputString += digit;
    }
    calcDisplay.textContent = inputString;
  });
});

document.getElementById("dotBtn").addEventListener("click", () => {
  if (!inputString.includes(".")) {
    inputString += ".";
    calcDisplay.textContent = inputString;
  }
});

document.getElementById("backspaceBtn").addEventListener("click", () => {
  inputString = inputString.length > 1 ? inputString.slice(0, -1) : "0";
  calcDisplay.textContent = inputString;
});

document.getElementById("addBtn").addEventListener("click", () => {
  const valueToAdd = parseFloat(inputString);
  if (!isNaN(valueToAdd) && valueToAdd > 0) {
    const goal = getActiveGoal();
    goal.current = Math.round((goal.current + valueToAdd) * 100) / 100;
    inputString = "0";
    updateUI();
  }
});

function openModal(mode) {
  modalMode = mode;
  const goal = getActiveGoal();
  if (mode === "new") {
    modalTitle.textContent = "Set New Goal";
    modalNameInput.value = `Goal ${goals.length + 1}`;
    modalTargetInput.value = "";
    modalStartInput.value = "";
    startingField.style.display = "flex";
  } else {
    modalTitle.textContent = "Edit Goal";
    modalNameInput.value = goal.name;
    modalTargetInput.value = goal.target;
    startingField.style.display = "none";
  }
  goalModal.classList.add("open");
  modalTargetInput.focus();
}

document.getElementById("editGoalBtn").addEventListener("click", () => openModal("edit"));
goalText.addEventListener("click", () => openModal("edit"));
document.getElementById("modalCancelBtn").addEventListener("click", () => {
  goalModal.classList.remove("open");
});

document.getElementById("modalSaveBtn").addEventListener("click", () => {
  const name = modalNameInput.value.trim() || `Goal ${goals.length + 1}`;
  const target = parseFloat(modalTargetInput.value);
  const startVal = parseFloat(modalStartInput.value);
  if (isNaN(target) || target <= 0) return;

  if (modalMode === "new") {
    const currentColor = getActiveGoal().color || "#4f46e5";
    const newGoal = {
      id: Date.now(),
      name,
      current: !isNaN(startVal) && startVal > 0 ? startVal : 0,
      target,
      color: currentColor
    };
    goals.push(newGoal);
    activeGoalId = newGoal.id;
    inputString = "0";
  } else {
    const goal = getActiveGoal();
    goal.name = name;
    goal.target = target;
  }

  goalModal.classList.remove("open");
  updateUI();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  const goal = getActiveGoal();
  goal.current = 0;
  inputString = "0";
  updateUI();
});

deleteGoalBtn.addEventListener("click", () => {
  if (goals.length <= 1) return;
  goals = goals.filter((g) => g.id !== activeGoalId);
  activeGoalId = goals[0].id;
  inputString = "0";
  updateUI();
});

updateUI();