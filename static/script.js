let solutions = [];
let curIndex = 0;
let autoplayTimer = null;

const nInput = document.getElementById('nInput');
const solveBtn = document.getElementById('solveBtn');
const boardContainer = document.getElementById('boardContainer');
const solLabel = document.getElementById('solLabel');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const autoBtn = document.getElementById('autoBtn');
const meta = document.getElementById('meta');

function renderBoard(n, placement) {
  boardContainer.style.setProperty('--n', n);
  boardContainer.style.width = '360px';
  boardContainer.style.height = '360px';
  boardContainer.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
  boardContainer.style.gridTemplateRows = `repeat(${n}, 1fr)`;
  boardContainer.innerHTML = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + (((r + c) % 2 === 0) ? 'light' : 'dark');
      if (placement && placement[r] === c) {
        const q = document.createElement('div');
        q.className = 'queen';
        q.textContent = '♕';
        cell.appendChild(q);
      }
      boardContainer.appendChild(cell);
    }
  }
}

function updateNav() {
  solLabel.textContent = solutions.length ? `Solution: ${curIndex + 1} / ${solutions.length}` : 'Solution: — / —';
  prevBtn.disabled = curIndex <= 0;
  nextBtn.disabled = curIndex >= solutions.length - 1;
  meta.textContent = solutions.length ? `n=${solutions[0].length} · ${solutions.length} solutions` : '';
}

async function fetchSolutions() {
  const n = parseInt(nInput.value) || 8;
  try {
    solveBtn.disabled = true;
    solveBtn.textContent = 'Solving...';
    const res = await fetch('/solve', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ n })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Error fetching solutions');
      return;
    }
    solutions = data.solutions;
    curIndex = 0;
    renderBoard(n, solutions.length ? solutions[0] : null);
    updateNav();
  } catch (e) {
    console.error(e);
    alert('Request failed.');
  } finally {
    solveBtn.disabled = false;
    solveBtn.textContent = 'Solve';
  }
}

solveBtn.addEventListener('click', fetchSolutions);
prevBtn.addEventListener('click', () => {
  if (curIndex > 0) curIndex--;
  renderBoard(solutions[curIndex].length, solutions[curIndex]);
  updateNav();
});
nextBtn.addEventListener('click', () => {
  if (curIndex < solutions.length - 1) curIndex++;
  renderBoard(solutions[curIndex].length, solutions[curIndex]);
  updateNav();
});

autoBtn.addEventListener('click', () => {
  if (!solutions.length) return;
  if (autoplayTimer) {
    clearInterval(autoplayTimer); autoplayTimer = null; autoBtn.textContent = 'Auto Play ▶';
  } else {
    autoplayTimer = setInterval(() => {
      curIndex = (curIndex + 1) % solutions.length;
      renderBoard(solutions[curIndex].length, solutions[curIndex]);
      updateNav();
    }, 800);
    autoBtn.textContent = 'Stop ◼';
  }
});

// init
renderBoard(8, null);
updateNav();
