// BrainArena: beginner-friendly quiz and progress app.
// This version stores progress in this browser using localStorage.

const challenges = {
  logic: {
    title: "LOGIC LAB", emoji: "🧩",
    questions: [
      { q: "What number comes next? 2, 4, 8, 16, ...", hint: "Look at how each number changes.", answers: ["18", "24", "32", "30"], correct: 2, explain: "Each number is multiplied by 2. So 16 × 2 = 32." },
      { q: "A book and a pen cost ₹110 together. The book costs ₹100 more than the pen. What is the pen's price?", hint: "Try checking your answer by adding the two prices.", answers: ["₹10", "₹5", "₹15", "₹20"], correct: 1, explain: "The pen is ₹5 and the book is ₹105. Together they cost ₹110." },
      { q: "Which one does not belong?", hint: "Think about what each item is.", answers: ["Triangle", "Square", "Circle", "Cube"], correct: 3, explain: "A cube is three-dimensional. The others are flat, 2D shapes." },
      { q: "If all Zips are Zaps, and all Zaps are Zops, which statement must be true?", hint: "Follow the groups in order.", answers: ["All Zops are Zips", "All Zips are Zops", "No Zips are Zops", "All Zaps are Zips"], correct: 1, explain: "If Zips are inside the Zap group, and Zaps are inside the Zop group, all Zips are Zops." },
      { q: "You have 3 switches outside a room and one bulb inside. You can enter the room only once. What can help you identify the correct switch?", hint: "A bulb gives off more than light.", answers: ["The bulb's warmth", "The room's size", "The door colour", "The floor pattern"], correct: 0, explain: "A switched-on bulb becomes warm. Light and warmth together can help distinguish the switch." }
    ]
  },
  real: {
    title: "REAL WORLD ARENA", emoji: "🌍",
    questions: [
      { q: "Your classroom tap is dripping. What is the best first action?", hint: "Choose a practical action that prevents waste.", answers: ["Ignore it", "Report it and close it properly if safe", "Wait a month", "Use more water"], correct: 1, explain: "Reporting the leak and closing the tap properly helps prevent water waste." },
      { q: "Your team has 30 minutes to finish a project. What should you do first?", hint: "Think about teamwork and priorities.", answers: ["Argue about the design", "Identify the essential tasks and divide them", "Let one person do everything", "Stop working"], correct: 1, explain: "Prioritising and sharing tasks makes the best use of limited time." },
      { q: "You find an old phone that no longer works. What is a responsible choice?", hint: "Think about electronic waste.", answers: ["Throw it in a river", "Burn it", "Take it to an authorised e-waste collection point", "Leave it outdoors"], correct: 2, explain: "Authorised e-waste collection helps recover materials and manage hazardous parts safely." },
      { q: "A school wants to reduce electricity use. Which is a sensible first step?", hint: "Start with a simple habit.", answers: ["Keep every light on", "Switch off unused lights and devices", "Open the fridge often", "Use more chargers"], correct: 1, explain: "Turning off unused equipment is a simple way to reduce unnecessary electricity use." },
      { q: "Two people in your group disagree. What is the most helpful response?", hint: "Good decisions need listening.", answers: ["Ignore one person", "Listen to both ideas and compare reasons", "Choose randomly", "Stop the project"], correct: 1, explain: "Listening and comparing reasons helps a team make a thoughtful decision." }
    ]
  },
  tech: {
    title: "TECH QUEST", emoji: "⚡",
    questions: [
      { q: "Which component is commonly used to limit current through an LED?", hint: "It is measured in ohms.", answers: ["Resistor", "Switch", "Battery holder", "Speaker"], correct: 0, explain: "A suitable series resistor limits the current flowing through an LED." },
      { q: "Which sensor can detect light intensity?", hint: "Its name includes the word 'dependent'.", answers: ["LDR", "Thermistor", "Microphone", "Ultrasonic sensor"], correct: 0, explain: "An LDR (light-dependent resistor) changes resistance with light intensity." },
      { q: "What does a microcontroller do in a simple smart device?", hint: "Think of it as the device's small controller.", answers: ["Only stores water", "Reads inputs and controls outputs", "Creates sunlight", "Replaces every sensor"], correct: 1, explain: "A microcontroller reads inputs, processes instructions and controls outputs." },
      { q: "Which unit is used to measure electrical resistance?", hint: "It is named after a scientist.", answers: ["Volt", "Ampere", "Ohm", "Watt"], correct: 2, explain: "Electrical resistance is measured in ohms (Ω)." },
      { q: "A solar panel converts sunlight mainly into which form of energy?", hint: "Think about what powers a small lamp.", answers: ["Sound energy", "Electrical energy", "Chemical energy only", "Nuclear energy"], correct: 1, explain: "A photovoltaic solar panel converts light energy into electrical energy." }
    ]
  }
};

const dailyQuestion = {
  title: "DAILY BRAIN BOOST", emoji: "🌟",
  questions: [
    { q: "A school has 10 unused computers. What is a smart way to decide what to do with them?", hint: "Think about checking before choosing.", answers: ["Throw them away immediately", "Check their condition, repair or reuse where possible", "Leave them in the rain", "Buy 10 more first"], correct: 1, explain: "Checking condition first helps the school reuse working devices or arrange responsible recycling." }
  ]
};

const STORAGE_KEY = "brainArenaProgress_v1";
const defaultProgress = { xp: 0, solved: 0, streak: 0, lastPlayed: "", completed: [] };
let progress = loadProgress();
let activeQuestions = [];
let activeIndex = 0;
let selectedAnswer = null;
let answered = false;
let earnedThisRound = 0;
let activeTitle = "";

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaultProgress, ...saved } : { ...defaultProgress };
  } catch (error) {
    return { ...defaultProgress };
  }
}
function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}
function getLevel(xp) {
  if (xp >= 400) return { name: "Brain Master", emoji: "👑", floor: 400, next: null };
  if (xp >= 250) return { name: "Genius", emoji: "🧠", floor: 250, next: 400 };
  if (xp >= 100) return { name: "Thinker", emoji: "🚀", floor: 100, next: 250 };
  return { name: "Starter", emoji: "🌱", floor: 0, next: 100 };
}
function updateDashboard() {
  const level = getLevel(progress.xp);
  document.getElementById("header-xp").textContent = progress.xp;
  document.getElementById("total-xp").textContent = progress.xp;
  document.getElementById("solved").textContent = `${progress.solved} ${progress.solved === 1 ? "challenge" : "challenges"}`;
  document.getElementById("streak").textContent = `${progress.streak} ${progress.streak === 1 ? "day" : "days"}`;
  document.getElementById("level").textContent = level.name;
  document.getElementById("progress-level").textContent = `${level.name} ${level.emoji}`;
  document.getElementById("progress-xp").textContent = progress.xp;
  document.getElementById("progress-message").textContent = progress.xp === 0 ? "Your first adventure starts here!" : "Great work — keep your curiosity growing!";
  const pointsInLevel = progress.xp - level.floor;
  const levelWidth = level.next ? (pointsInLevel / (level.next - level.floor)) * 100 : 100;
  document.getElementById("progress-fill").style.width = `${Math.min(100, levelWidth)}%`;
  document.getElementById("next-level").textContent = level.next ? `${level.next - progress.xp} XP to next level` : "Maximum level reached!";
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2500);
}
function openQuiz(category) {
  const pack = category === "daily" ? dailyQuestion : challenges[category];
  if (!pack) return;
  activeQuestions = pack.questions;
  activeTitle = pack.title;
  activeIndex = 0;
  earnedThisRound = 0;
  document.getElementById("quiz-category").textContent = pack.title;
  document.getElementById("quiz-modal").classList.add("open");
  document.getElementById("quiz-modal").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  renderQuestion();
}
function closeQuiz() {
  document.getElementById("quiz-modal").classList.remove("open");
  document.getElementById("quiz-modal").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
function renderQuestion() {
  const item = activeQuestions[activeIndex];
  selectedAnswer = null;
  answered = false;
  document.getElementById("question-count").textContent = `QUESTION ${activeIndex + 1} / ${activeQuestions.length}`;
  document.getElementById("quiz-progress-fill").style.width = `${((activeIndex + 1) / activeQuestions.length) * 100}%`;
  document.getElementById("question-emoji").textContent = activeTitle === "DAILY BRAIN BOOST" ? "🌟" : challenges[Object.keys(challenges).find(key => challenges[key].title === activeTitle)]?.emoji || "🧠";
  document.getElementById("quiz-title").textContent = item.q;
  document.getElementById("question-hint").textContent = item.hint;
  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "feedback";
  const list = document.getElementById("answer-list");
  list.innerHTML = "";
  item.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.className = "answer-option";
    button.textContent = `${String.fromCharCode(65 + index)}.  ${answer}`;
    button.addEventListener("click", () => selectAnswer(index));
    list.appendChild(button);
  });
  const next = document.getElementById("next-button");
  next.disabled = true;
  next.textContent = "Check answer";
}
function selectAnswer(index) {
  if (answered) return;
  selectedAnswer = index;
  document.querySelectorAll(".answer-option").forEach((button, i) => button.classList.toggle("selected", i === index));
  document.getElementById("next-button").disabled = false;
}
function checkAnswer() {
  if (selectedAnswer === null || answered) return;
  answered = true;
  const item = activeQuestions[activeIndex];
  const buttons = document.querySelectorAll(".answer-option");
  const isCorrect = selectedAnswer === item.correct;
  buttons.forEach((button, index) => {
    button.disabled = true;
    if (index === item.correct) button.classList.add("correct");
    else if (index === selectedAnswer) button.classList.add("wrong");
  });
  const feedback = document.getElementById("feedback");
  if (isCorrect) {
    earnedThisRound += 20;
    feedback.textContent = `✨ Correct! ${item.explain}`;
    feedback.className = "feedback good";
  } else {
    feedback.textContent = `Good try! ${item.explain}`;
    feedback.className = "feedback try-again";
  }
  document.getElementById("next-button").textContent = activeIndex === activeQuestions.length - 1 ? "Finish challenge" : "Next question";
}
function finishChallenge() {
  const today = new Date().toISOString().slice(0, 10);
  if (progress.lastPlayed !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    progress.streak = progress.lastPlayed === yesterday ? progress.streak + 1 : 1;
    progress.lastPlayed = today;
  }
  progress.xp += earnedThisRound;
  progress.solved += 1;
  progress.completed.push({ title: activeTitle, date: today, xp: earnedThisRound });
  saveProgress();
  updateDashboard();
  closeQuiz();
  showToast(`Challenge complete! You earned ${earnedThisRound} XP 🎉`);
}
function nextQuestion() {
  if (!answered) {
    checkAnswer();
    return;
  }
  if (activeIndex < activeQuestions.length - 1) {
    activeIndex += 1;
    renderQuestion();
  } else {
    finishChallenge();
  }
}

document.querySelectorAll(".challenge-card").forEach(card => {
  card.addEventListener("click", () => openQuiz(card.dataset.category));
});
document.getElementById("daily-button").addEventListener("click", () => openQuiz("daily"));
document.getElementById("close-modal").addEventListener("click", closeQuiz);
document.getElementById("next-button").addEventListener("click", nextQuestion);
document.getElementById("quiz-modal").addEventListener("click", event => {
  if (event.target.id === "quiz-modal") closeQuiz();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeQuiz();
});
updateDashboard();
