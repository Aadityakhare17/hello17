// --- Score Management ---
let civicsScore = parseInt(localStorage.getItem('civicsScore') || '0', 10);
const scoreSpan = document.getElementById('score-value');
const floater = document.getElementById('floating-score');

function addScore(points, event) {
  civicsScore += points;
  scoreSpan.innerText = civicsScore;
  localStorage.setItem('civicsScore', civicsScore);
  
  // Floating animation
  if (event) {
    floater.innerText = `+${points}`;
    floater.style.left = `${event.clientX}px`;
    floater.style.top = `${event.clientY}px`;
    floater.style.animation = 'none';
    void floater.offsetWidth; // Trigger reflow
    floater.style.animation = 'floatUp 1s forwards';
  }
}

// --- Timeline Interactivity ---
const timelineDetails = {
  primary: {
    title: "Primaries & Caucuses",
    description: "This is when the parties pick their 'champions'. Voters in each state take part in elections (primaries) or local meetings (caucuses) to choose delegates who pledge to support a specific candidate.",
    pointsAwarded: false
  },
  convention: {
    title: "National Conventions",
    description: "The big party! Delegates from all states gather to officially nominate their candidate for President and Vice President. The candidates also announce their platform (their promises to the country).",
    pointsAwarded: false
  },
  campaign: {
    title: "General Campaign",
    description: "The nominees travel the country, hold rallies, and participate in televised debates. They are trying to convince undecided voters and rally their base before Election Day.",
    pointsAwarded: false
  },
  election: {
    title: "Election Day",
    description: "Always the Tuesday following the first Monday in November. Citizens cast their ballots. However, the popular vote determines the electors for the Electoral College, which officially elects the President.",
    pointsAwarded: false
  }
};

let currentTimelineStage = null;

function showTimelineDetail(stage, event) {
  currentTimelineStage = stage;
  const detailCard = document.getElementById('timeline-detail');
  const titleEl = document.getElementById('td-title');
  const descEl = document.getElementById('td-desc');
  
  const data = timelineDetails[stage];
  titleEl.innerText = data.title;
  descEl.innerText = data.description;
  
  detailCard.classList.remove('hidden');
}

function closeTimelineDetail() {
  const detailCard = document.getElementById('timeline-detail');
  detailCard.classList.add('hidden');
  
  if (currentTimelineStage && !timelineDetails[currentTimelineStage].pointsAwarded) {
    // try to get a rough position, or just use center screen
    addScore(10, {clientX: window.innerWidth/2, clientY: window.innerHeight/2});
    timelineDetails[currentTimelineStage].pointsAwarded = true;
  }
}

// --- Quiz Logic ---
let quizActive = true;

function nextQuizStep(nextStepId, isLast = false) {
  // Hide current
  document.querySelector('.quiz-step.active').classList.remove('active');
  // Show next
  document.getElementById(nextStepId).classList.add('active');
  
  // Update progress
  const progressBar = document.getElementById('quiz-progress');
  if (nextStepId === 'q2') progressBar.style.width = '66%';
  if (nextStepId === 'q3') progressBar.style.width = '100%';
}

function showQuizResult(eligible, message, stepToHide) {
  document.getElementById(stepToHide).classList.remove('active');
  const resContainer = document.getElementById('quiz-result');
  resContainer.classList.add('active');
  
  const title = document.getElementById('result-title');
  const desc = document.getElementById('result-desc');
  const link = document.getElementById('register-link');
  
  if (eligible) {
    title.innerText = "You're Eligible!";
    title.style.color = "var(--accent-teal)";
    desc.innerText = message;
    link.classList.remove('hidden');
    addScore(20, {clientX: window.innerWidth/2, clientY: window.innerHeight/2});
  } else {
    title.innerText = "Not Quite Yet.";
    title.style.color = "#ff8f8f"; // soft red
    desc.innerText = message;
    link.classList.add('hidden');
  }
}

async function finishQuiz() {
  const stateVal = document.getElementById('state-select').value;
  if (!stateVal) {
    alert("Please select a state to continue.");
    return;
  }
  
  try {
    // Send payload matching the Python API (Assume they answered 18+ and Citizen to get here)
    const payload = {
        age: 18,
        citizen: true,
        registered: false
    };

    const response = await fetch('http://localhost:8080/check_eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) throw new Error("Network response was not ok");
    
    const data = await response.json();
    
    // Append the state-specific string to the generic message if they need to register
    let finalMessage = data.message;
    const datesContainer = document.getElementById('state-dates-container');
    if (datesContainer && datesContainer.innerText) {
        finalMessage += ` For ${stateVal}: ${datesContainer.innerText}`;
    }

    showQuizResult(data.eligible, finalMessage, 'q3');
    
  } catch (error) {
    console.error("Error connecting to backend:", error);
    showQuizResult(true, "We couldn't connect to the server, but assuming you are 18 and a citizen, you are eligible to vote! Please check your state's registration requirements.", 'q3');
  }
}

// Add interactive event listener to fetch dates when state is selected
document.addEventListener('DOMContentLoaded', () => {
    const stateSelect = document.getElementById('state-select');
    if (stateSelect) {
        stateSelect.addEventListener('change', async (e) => {
            const stateVal = e.target.value;
            const container = document.getElementById('state-dates-container');
            container.innerText = "Fetching dates...";
            
            try {
                const response = await fetch(`http://localhost:8080/get_dates/${stateVal}`);
                if (!response.ok) throw new Error("Could not fetch");
                const data = await response.json();
                
                if (data.dates) {
                    container.innerText = `Registration: ${data.dates.registration} | Primary: ${data.dates.primary} | General: ${data.dates.general}`;
                } else {
                    container.innerText = data.error || "No dates found.";
                }
            } catch (err) {
                console.error(err);
                container.innerText = "(Failed to fetch local dates from server. Make sure main.py is running!)";
            }
        });
    }
});

function resetQuiz() {
  document.querySelector('.quiz-step.active').classList.remove('active');
  document.getElementById('q1').classList.add('active');
  document.getElementById('quiz-progress').style.width = '33%';
  document.getElementById('state-select').value = "";
}

// --- Decoder Glossary ---
// The glossary terms are now loaded from the Python server
let glossaryTerms = [];

async function initGlossary() {
  const grid = document.getElementById('glossary-grid');
  grid.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Loading definitions from server...</p>';
  
  try {
      const response = await fetch('http://localhost:8080/get_glossary');
      if (!response.ok) throw new Error("Could not fetch glossary");
      const data = await response.json();
      glossaryTerms = data.glossary;
      
      grid.innerHTML = '';
      glossaryTerms.forEach(item => {
        const card = document.createElement('div');
        card.className = 'term-card glass-panel';
        card.innerHTML = `<h3>${item.term}</h3><p>${item.def}</p>`;
        grid.appendChild(card);
      });
  } catch (error) {
      console.error(error);
      grid.innerHTML = '<p style="text-align: center; color: #ff8f8f;">Failed to connect to Python backend! Ensure `python main.py` is running.</p>';
  }
}

function filterGlossary() {
  const query = document.getElementById('decoder-search').value.toLowerCase();
  const cards = document.querySelectorAll('.term-card');
  
  let matchFound = false;
  cards.forEach(card => {
    const term = card.querySelector('h3').innerText.toLowerCase();
    if (term.includes(query)) {
      card.style.display = 'block';
      matchFound = true;
    } else {
      card.style.display = 'none';
    }
  });
  
  // Give points for using the decoder the first time
  if (query.length > 2 && !window.decoderUsed) {
    addScore(5, {clientX: window.innerWidth/2, clientY: window.innerHeight/2});
    window.decoderUsed = true;
  }
}

// --- Myth Busters ---
function flipMyth(cardElement) {
  cardElement.classList.toggle('flipped');
  
  if (!cardElement.pointsAwarded && cardElement.classList.contains('flipped')) {
    const rect = cardElement.getBoundingClientRect();
    addScore(5, {clientX: rect.left + rect.width/2, clientY: rect.top + rect.height/2});
    cardElement.pointsAwarded = true;
  }
}

// Initialize
window.onload = () => {
  scoreSpan.innerText = civicsScore;
  initGlossary();
};
