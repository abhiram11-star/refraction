
// ==================================
// SUNRISE TO SUNSET BACKGROUND
// ==================================

const sunrise = document.querySelector(".sunrise");
const sunset = document.querySelector(".sunset");


function updateSky() {
    const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollable > 0
        ? Math.min(window.scrollY / scrollable, 1)
        : 0;

    // Sunrise gradually changes into sunset
    sunset.style.opacity = Math.min(progress * 1.5, 1);

    // Move the sun from left to right
    const sun = document.querySelector(".animated-sun");
    const glow = document.querySelector(".sun-glow");

    const horizontalPosition = 10 + progress * 80;
    const verticalPosition = 48 - Math.sin(progress * Math.PI) * 25;

    sun.style.left = horizontalPosition + "%";
    sun.style.top = verticalPosition + "%";

    glow.style.left = horizontalPosition + "%";
    glow.style.top = verticalPosition + "%";
}


window.addEventListener("scroll", updateSky);
window.addEventListener("resize", updateSky);

updateSky();


// ==================================
// QUIZ QUESTIONS
// ==================================

const questions = [
    {
        question: "What is atmospheric refraction?",
        options: [
            "Reflection of light",
            "Bending of light in the atmosphere",
            "Splitting of light",
            "Absorption of light"
        ],
        answer: 1
    },
    {
        question: "Why does the density of air change with height?",
        options: [
            "Because of changing pressure and temperature",
            "Because of sunlight colour",
            "Because of Earth's rotation only",
            "Because of clouds"
        ],
        answer: 0
    },
    {
        question: "Why does the Sun appear higher than its actual position?",
        options: [
            "Reflection",
            "Dispersion",
            "Atmospheric refraction",
            "Scattering"
        ],
        answer: 2
    },
    {
        question: "What is advance sunrise?",
        options: [
            "Sun appearing before actual sunrise",
            "Sun appearing after sunset",
            "Sun becoming brighter",
            "Sun changing colour"
        ],
        answer: 0
    },
    {
        question: "Approximately how much earlier is sunrise visible due to refraction?",
        options: [
            "30 seconds",
            "2 minutes",
            "10 minutes",
            "1 hour"
        ],
        answer: 1
    },
    {
        question: "What is delayed sunset?",
        options: [
            "Sun setting earlier",
            "Sun appearing after it has actually gone below the horizon",
            "Sun becoming smaller",
            "Sunlight being reflected by clouds"
        ],
        answer: 1
    },
    {
        question: "What is the apparent position of the Sun?",
        options: [
            "Its actual physical position",
            "The position where it appears to be",
            "Its position at noon",
            "Its position behind Earth"
        ],
        answer: 1
    },
    {
        question: "Why does the Sun look flattened near the horizon?",
        options: [
            "Its size decreases",
            "Its lower edge is refracted more than its upper edge",
            "Clouds cover its lower half",
            "Earth blocks its light"
        ],
        answer: 1
    },
    {
        question: "When is atmospheric refraction strongest for sunlight?",
        options: [
            "Near the horizon",
            "At the centre of the sky",
            "Only at midnight",
            "Only during rain"
        ],
        answer: 0
    },
    {
        question: "What is the key idea of atmospheric refraction?",
        options: [
            "We see the Sun exactly where it is",
            "Light never changes direction",
            "We see the Sun where its light appears to come from",
            "The Sun moves around Earth"
        ],
        answer: 2
    }
];


// ==================================
// QUIZ SOUND EFFECTS
// ==================================

let audioContext;

function playSound(type) {
    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        const sounds = {
            correct: [660, 880],
            wrong: [220, 165],
            victory: [523, 659, 784, 1047]
        };

        const notes = sounds[type];
        if (!notes) return;

        const now = audioContext.currentTime;

        notes.forEach((frequency, index) => {
            const start = now + index * 0.14;

            oscillator.frequency.setValueAtTime(frequency, start);

            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(0.15, start + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
        });

        oscillator.start(now);
        oscillator.stop(now + notes.length * 0.14 + 0.15);

    } catch (error) {
        console.log("Audio could not play:", error);
    }
}


// ==================================
// QUIZ FUNCTIONALITY
// ==================================

let currentQuestion = 0;
let score = 0;
let answered = false;

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");
const feedbackElement = document.getElementById("feedback");
const nextButton = document.getElementById("next-btn");
const scoreElement = document.getElementById("score");

function loadQuestion() {
    answered = false;

    const current = questions[currentQuestion];

    questionElement.textContent =
        `Question ${currentQuestion + 1} of ${questions.length}: ${current.question}`;

    optionsElement.innerHTML = "";
    feedbackElement.textContent = "";
    nextButton.style.display = "none";

    current.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.textContent = option;

        button.addEventListener("click", () => {
            checkAnswer(index, button);
        });

        optionsElement.appendChild(button);
    });
}

function checkAnswer(selectedIndex, selectedButton) {
    if (answered) return;

    answered = true;

    const correctIndex = questions[currentQuestion].answer;
    const allButtons = optionsElement.querySelectorAll("button");

    allButtons.forEach(button => {
        button.disabled = true;
    });

    if (selectedIndex === correctIndex) {
        score++;

        feedbackElement.textContent = "✓ Correct! Excellent!";
        feedbackElement.style.color = "#80ffb0";

        selectedButton.style.borderColor = "#80ffb0";

        playSound("correct");

    } else {
        feedbackElement.textContent =
            "✗ Not quite! The correct answer is: " +
            questions[currentQuestion].options[correctIndex];

        feedbackElement.style.color = "#ff8d8d";

        selectedButton.style.borderColor = "#ff8d8d";
        allButtons[correctIndex].style.borderColor = "#80ffb0";

        playSound("wrong");
    }

    scoreElement.textContent =
        `Score: ${score} / ${questions.length}`;

    nextButton.style.display = "inline-block";

    if (currentQuestion === questions.length - 1) {
        nextButton.textContent = "See Final Result";
    }
}

function finishQuiz() {
    questionElement.textContent = "Quiz Completed! 🎉";

    optionsElement.innerHTML = "";

    feedbackElement.textContent =
        `Your final score is ${score} out of ${questions.length}!`;

    feedbackElement.style.color = "#ffd27a";

    scoreElement.textContent =
        `Final Score: ${score} / ${questions.length}`;

    nextButton.textContent = "Try Again";
    playSound("victory");
}

nextButton.addEventListener("click", () => {
    if (currentQuestion === questions.length - 1) {
        if (nextButton.textContent === "Try Again") {
            currentQuestion = 0;
            score = 0;
            scoreElement.textContent = "Score: 0";
            loadQuestion();
        } else {
            finishQuiz();
        }
    } else {
        currentQuestion++;
        loadQuestion();
    }
});


// START QUIZ
loadQuestion();

// PREMIUM SCROLL REVEAL ANIMATION

const diagramObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("diagram-visible");
            diagramObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.2
});

document.querySelectorAll(".science-diagram").forEach((diagram) => {
    diagram.classList.add("diagram-hidden");
    diagramObserver.observe(diagram);
});

// CINEMATIC FINALE REVEAL

const finale = document.querySelector(".cinematic-finale");

if (finale) {
    finale.classList.add("finale-ready");

    const finaleObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                finale.classList.add("finale-visible");
                finaleObserver.unobserve(finale);
            }
        });
    }, {
        threshold: 0.05
    });

    finaleObserver.observe(finale);
}

