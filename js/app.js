const dropdown = document.querySelector('.dropdown-menu');
const button = document.querySelector('.dropdown-icon');
const menu = document.querySelector('.dropdown-list');

function toggleMenu(forceState) {
    const isOpen = typeof forceState === 'boolean'
        ? forceState
        : !menu.classList.contains('open');

    menu.classList.toggle('open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
}

button.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleMenu();
});

document.addEventListener('click', (event) => {
    if(!dropdown.contains(event.target)) {
        toggleMenu(false);
    }
});

/* ============ 2. СТРАНИЦА КАРТОЧЕК ============ */
// На главной нет элемента #card, поэтому весь код карточек
// запускаем только там, где он есть.


// Состояние приложения — храним в переменных, а не в HTML
let words = [];       // все слова из json
let queue = [];       // очередь id слов, которые ещё надо выучить
let progress = {};    // { learned: [...], attempts: {...} }

async function initLearnPage() {
    try {
        words = await getWords();
        progress = await loadProgress();
    } catch (error) {
        console.error(error);
        document.getElementById('card-word').textContent = 'Could not load words';
        return;
    }
    
    buildQueue();
    
    cardEl.addEventListener('click', flipCard);
    cardEl.addEventListener('keydown', e => { 
        if(e.key === ' ' || e.key === 'Enter'){
            e.preventDefault();
            flipCard();
        }  
    });
    document.getElementById('learned-btn').addEventListener('click', onLearned);
    document.getElementById('again-btn').addEventListener('click', onAgain);
    document.getElementById('restart-btn').addEventListener('click', onRestart);
    
    showCard();
    
    console.log(words, queue);
}

function buildQueue() {
    queue = words
        .filter(w => !progress.learned.includes(w.id))
        .map(w => w.id);
}

function updateProgress() {
    document.getElementById('progress').textContent =
        'Learned ' + progress.learned.length + ' of ' + words.length;
}

function showCard() {
    updateProgress();

    if (queue.length === 0) {
        showResult();
        return;
    }

    const word = words.find(w => w.id === queue[0]);

    document.getElementById('card-word').textContent = word.word;
    document.getElementById('card-translation').textContent = word.translation;
    document.getElementById('card-example').textContent = word.example;

    const image = document.getElementById('card-image');
    if (word.image) {
        image.src = word.image;
        image.alt = word.word;
        image.classList.remove('hidden');
    } else {
        image.classList.add('hidden');
        image.removeAttribute('src');
        image.alt = '';
    }

    cardEl.classList.remove('flipped');
    document.getElementById('answer-buttons').classList.add('hidden');
}

function flipCard() {
    cardEl.classList.add('flipped');
    document.getElementById('answer-buttons').classList.remove('hidden');
}

async function onLearned() {
    const id = queue.shift();
    progress.learned.push(id);
    await saveProgress(progress);
    showCard();    
}

async function onAgain() {
    const id = queue.shift();
    progress.attempts[id] = (progress.attempts[id] || 0) + 1;
    queue.push(id);
    await saveProgress(progress);
    showCard();
}

function showResult() {
    document.getElementById('study').classList.add('hidden');
    document.getElementById('result').classList.remove('hidden');
    
    document.getElementById('result-count').textContent =
        'Words learned: ' + progress.learned.length;

    const hardest = Object.entries(progress.attempts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id, count]) => {
            const w = words.find(item => item.id === Number(id));
            return w ? w.word + ' (' + count + ')' : null;
        })
        .filter(Boolean);

    document.getElementById('result-hard').textContent =
        'Hardest words: ' + (hardest.length ? hardest.join(', ') : 'none, great job!');
}

async function onRestart() {
    progress = { learned: [], attempts: {} };
    await saveProgress(progress);
    buildQueue();

    document.getElementById('result').classList.add('hidden');
    document.getElementById('study').classList.remove('hidden');
    showCard();
}

const cardEl = document.getElementById('card');
if (cardEl) {
  initLearnPage();
}
