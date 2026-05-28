const wordSets = {
  starter: ["the", "and", "you", "that", "was", "for", "are", "with", "his", "they"],
  review: ["have", "from", "one", "had", "word", "but", "not", "what", "all", "were"],
  stretch: ["when", "your", "can", "said", "there", "use", "each", "which", "she", "how"]
};

const state = {
  setName: "starter",
  round: 1,
  score: 0,
  streak: 0,
  target: "",
  locked: false,
  queue: []
};

const answersEl = document.querySelector("#answers");
const targetWordEl = document.querySelector("#targetWord");
const feedbackEl = document.querySelector("#feedback");
const scoreEl = document.querySelector("#score");
const streakEl = document.querySelector("#streak");
const roundEl = document.querySelector("#round");
const nextButton = document.querySelector("#nextButton");
const soundButton = document.querySelector("#soundButton");
const restartButton = document.querySelector("#restartButton");
const gameBoard = document.querySelector(".game-board");
const setButtons = document.querySelectorAll(".set-button");

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function buildQueue() {
  state.queue = shuffle(wordSets[state.setName]).slice(0, 10);
}

function makeChoices(target) {
  const distractors = shuffle(wordSets[state.setName].filter((word) => word !== target)).slice(0, 3);
  return shuffle([target, ...distractors]);
}

function speakWord() {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(state.target);
  utterance.rate = 0.78;
  utterance.pitch = 1.05;
  window.speechSynthesis.speak(utterance);
}

function updateStats() {
  scoreEl.textContent = state.score;
  streakEl.textContent = state.streak;
  roundEl.textContent = state.round;
}

function renderRound() {
  state.locked = false;
  state.target = state.queue[state.round - 1];
  targetWordEl.textContent = state.target;
  feedbackEl.textContent = "Choose the word you see on the card.";
  nextButton.hidden = true;
  answersEl.innerHTML = "";
  gameBoard.classList.remove("celebrate");

  makeChoices(state.target).forEach((word) => {
    const button = document.createElement("button");
    button.className = "answer-button";
    button.type = "button";
    button.textContent = word;
    button.dataset.word = word;
    button.addEventListener("click", () => chooseAnswer(button));
    answersEl.append(button);
  });

  updateStats();
}

function chooseAnswer(button) {
  if (state.locked) return;

  state.locked = true;
  const isCorrect = button.dataset.word === state.target;
  const buttons = answersEl.querySelectorAll(".answer-button");

  buttons.forEach((choice) => {
    choice.disabled = true;
    if (choice.dataset.word === state.target) {
      choice.classList.add("correct");
    }
  });

  if (isCorrect) {
    state.score += 10 + Math.min(state.streak, 4) * 2;
    state.streak += 1;
    button.classList.add("correct");
    feedbackEl.textContent = state.streak >= 3 ? "Great reading streak!" : "Yes, that word matches!";
    gameBoard.classList.add("celebrate");
  } else {
    state.streak = 0;
    button.classList.add("wrong");
    feedbackEl.textContent = `Good try. The matching word is ${state.target}.`;
  }

  updateStats();
  nextButton.hidden = false;
}

function nextRound() {
  if (state.round >= 10) {
    finishGame();
    return;
  }

  state.round += 1;
  renderRound();
}

function finishGame() {
  state.locked = true;
  targetWordEl.textContent = "done";
  answersEl.innerHTML = "";
  feedbackEl.textContent = `Game complete. Final score: ${state.score}.`;
  nextButton.hidden = true;
}

function restartGame() {
  state.round = 1;
  state.score = 0;
  state.streak = 0;
  buildQueue();
  renderRound();
}

setButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.setName = button.dataset.set;
    setButtons.forEach((item) => item.classList.toggle("active", item === button));
    restartGame();
  });
});

nextButton.addEventListener("click", nextRound);
soundButton.addEventListener("click", speakWord);
restartButton.addEventListener("click", restartGame);

restartGame();
