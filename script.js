const inputs = document.querySelectorAll('.time-input, .progression-select, .effort-slider');
const totalDisplay = document.getElementById('total-score');
const aiBox = document.getElementById('ai-overview');
const historyLog = document.getElementById('history-log');

function updateSystem() {
  let totalStrain = 0;
  const MAX_TENDON_CAPACITY = 120; 
  const rows = document.querySelectorAll('.workout-row');

  rows.forEach(row => {
    const time = parseFloat(row.querySelector('.time-input').value) || 0;
    const progressionMult = parseFloat(row.querySelector('.progression-select').value);
    const effortMult = parseFloat(row.querySelector('.effort-slider').value);
    const baseMult = parseFloat(row.dataset.baseIntensity);

    const rowLoad = baseMult * progressionMult * time * effortMult;
    totalStrain += rowLoad;

    const indicator = row.querySelector('.indicator');
    if (rowLoad > 40) {
      indicator.textContent = "Heavy";
      indicator.style.color = "var(--danger)";
    } else if (rowLoad > 0) {
      indicator.textContent = "Safe";
      indicator.style.color = "var(--safe)";
    } else {
      indicator.textContent = "--";
      indicator.style.color = "#444";
    }
  });

  const finalScore = (totalStrain / MAX_TENDON_CAPACITY * 10).toFixed(1);
  totalDisplay.innerHTML = `${finalScore}<span class="small">/10</span>`;

  if (finalScore == 0) {
    aiBox.textContent = "System ready. Input planned sets...";
    aiBox.style.borderColor = "#444";
  } else if (finalScore < 4.5) {
    aiBox.textContent = "Safe Load: Optimal for tendon remodeling.";
    aiBox.style.borderColor = "var(--safe)";
  } else if (finalScore < 7.5) {
    aiBox.textContent = "Moderate Load: Significant stress. Monitor for any sharpness.";
    aiBox.style.borderColor = "var(--warning)";
  } else {
    aiBox.textContent = "DANGER ZONE: High risk of aggravating bicep tear.";
    aiBox.style.borderColor = "var(--danger)";
  }
}

function saveSession() {
  const scoreRaw = totalDisplay.innerText;
  const score = scoreRaw.split('/')[0];
  if (parseFloat(score) === 0) return;

  const session = {
    date: new Date().toLocaleDateString(),
    score: score
  };

  const history = JSON.parse(localStorage.getItem('caliHistory')) || [];
  history.unshift(session);
  if (history.length > 10) history.pop();

  localStorage.setItem('caliHistory', JSON.stringify(history));
  displayHistory();
  alert("Session Saved!");
}

function displayHistory() {
  const history = JSON.parse(localStorage.getItem('caliHistory')) || [];
  historyLog.innerHTML = history.length > 0 ? 
    history.map(s => `<div class="dummy-log">${s.date}: ${s.score}/10</div>`).join('') :
    '<p style="font-size:0.8rem; color:#444">No previous sessions saved.</p>';
}

inputs.forEach(el => el.addEventListener('input', updateSystem));
window.onload = displayHistory;
