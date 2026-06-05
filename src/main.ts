import './style.css';
import { config } from './config';
import { ThreeBackground } from './background/ThreeBackground';

// Import Web Components
import './components/HeaderComponent';
import './components/NavComponent';
import { ExerciseCard } from './components/ExerciseCard';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Background
  let backgroundInstance: ThreeBackground | null = null;
  try {
    backgroundInstance = new ThreeBackground('bg-canvas');
  } catch (e) {
    console.error('Failed to initialize Three.js background', e);
  }

  const exercisesContainer = document.getElementById('exercises-container');
  if (!exercisesContainer) return;

  // State
  let selectedTopic = 'all';
  let selectedDifficulty = 'all';

  // Get unique topics and difficulties
  const topics = Array.from(new Set(config.exercises.map(ex => ex.topic)));
  const difficulties = ['Facile', 'Medio', 'Difficile'];

  // Create Filter Container
  const filterContainer = document.createElement('div');
  filterContainer.className = 'mb-8 p-6 bg-[var(--surface-dark)] border border-[var(--border-dark)] rounded-xl shadow-lg flex flex-wrap gap-6 items-center justify-between';
  
  // Topic Pills HTML
  let topicPillsHTML = `<button class="filter-pill topic-pill active px-3.5 py-1.5 rounded-full text-xs font-mono border border-[var(--border-dark)] transition cursor-pointer" data-topic="all">Tutti gli Argomenti</button>`;
  topics.forEach(t => {
    topicPillsHTML += `<button class="filter-pill topic-pill px-3.5 py-1.5 rounded-full text-xs font-mono border border-[var(--border-dark)] transition cursor-pointer" data-topic="${t}">${t}</button>`;
  });

  // Difficulty Pills HTML
  let diffPillsHTML = `<button class="filter-pill diff-pill active px-3.5 py-1.5 rounded-full text-xs font-mono border border-[var(--border-dark)] transition cursor-pointer" data-diff="all">Tutte le Difficoltà</button>`;
  difficulties.forEach(d => {
    let activeBorder = 'border-[var(--border-dark)]';
    if (d === 'Facile') activeBorder = 'hover:border-green-500 hover:text-green-400';
    if (d === 'Medio') activeBorder = 'hover:border-yellow-500 hover:text-yellow-400';
    if (d === 'Difficile') activeBorder = 'hover:border-red-500 hover:text-red-400';
    
    diffPillsHTML += `<button class="filter-pill diff-pill px-3.5 py-1.5 rounded-full text-xs font-mono border border-[var(--border-dark)] transition ${activeBorder} cursor-pointer" data-diff="${d}">${d}</button>`;
  });

  filterContainer.innerHTML = `
    <div class="flex flex-col gap-3 w-full md:w-auto">
      <span class="text-xs uppercase tracking-wider text-[var(--neon-pink)] font-mono font-bold">Argomento</span>
      <div class="flex flex-wrap gap-2">
        ${topicPillsHTML}
      </div>
    </div>
    <div class="flex flex-col gap-3 w-full md:w-auto mt-4 md:mt-0">
      <span class="text-xs uppercase tracking-wider text-[var(--neon-pink)] font-mono font-bold">Difficoltà</span>
      <div class="flex flex-wrap gap-2">
        ${diffPillsHTML}
      </div>
    </div>
  `;

  // Insert filter bar before exercises container
  exercisesContainer.parentNode?.insertBefore(filterContainer, exercisesContainer);

  // Styles for active state
  const style = document.createElement('style');
  style.textContent = `
    .filter-pill {
      background: rgba(255, 255, 255, 0.03);
      color: var(--text-secondary);
    }
    .filter-pill:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text-primary);
    }
    .filter-pill.active {
      background: var(--neon-pink) !important;
      border-color: var(--neon-pink) !important;
      color: var(--bg-dark) !important;
      font-weight: 600;
      box-shadow: 0 0 10px rgba(255, 255, 255, 0.2);
    }
    .filter-pill.diff-pill[data-diff="Facile"].active {
      background: rgba(34, 197, 94, 0.2) !important;
      border-color: rgb(34, 197, 94) !important;
      color: rgb(74, 222, 128) !important;
      box-shadow: 0 0 10px rgba(34, 197, 94, 0.2);
    }
    .filter-pill.diff-pill[data-diff="Medio"].active {
      background: rgba(234, 179, 8, 0.2) !important;
      border-color: rgb(234, 179, 8) !important;
      color: rgb(250, 204, 21) !important;
      box-shadow: 0 0 10px rgba(234, 179, 8, 0.2);
    }
    .filter-pill.diff-pill[data-diff="Difficile"].active {
      background: rgba(239, 68, 68, 0.2) !important;
      border-color: rgb(239, 68, 68) !important;
      color: rgb(248, 113, 113) !important;
      box-shadow: 0 0 10px rgba(239, 68, 68, 0.2);
    }
  `;
  document.head.appendChild(style);

  // Render function
  const renderCards = () => {
    exercisesContainer.innerHTML = '';
    
    let filtered = config.exercises.filter(ex => {
      const matchTopic = selectedTopic === 'all' || ex.topic === selectedTopic;
      const matchDifficulty = selectedDifficulty === 'all' || ex.difficulty === selectedDifficulty;
      return matchTopic && matchDifficulty;
    });

    if (filtered.length === 0) {
      exercisesContainer.innerHTML = `
        <div class="text-center py-12 border border-dashed border-[var(--border-dark)] rounded-xl bg-[var(--surface-dark)]">
          <p class="text-sm font-mono text-[var(--text-secondary)]">Nessun esercizio trovato per i filtri selezionati.</p>
        </div>
      `;
      return;
    }

    filtered.forEach((exercise) => {
      const originalIndex = config.exercises.findIndex(ex => ex.id === exercise.id) + 1;
      const card = document.createElement('exercise-card') as ExerciseCard;
      card.data = { exercise, index: originalIndex };
      exercisesContainer.appendChild(card);
    });
  };

  // Add event listeners for filters
  filterContainer.querySelectorAll('.topic-pill').forEach(pill => {
    pill.addEventListener('click', (e) => {
      filterContainer.querySelectorAll('.topic-pill').forEach(p => p.classList.remove('active'));
      const target = e.currentTarget as HTMLElement;
      target.classList.add('active');
      selectedTopic = target.getAttribute('data-topic') || 'all';
      renderCards();
    });
  });

  const updateBackgroundHighlight = (difficulty: string) => {
    if (!backgroundInstance) return;
    if (difficulty === 'all') {
      backgroundInstance.setHighlightColor(config.theme.accentColor);
    } else if (difficulty === 'Facile') {
      backgroundInstance.setHighlightColor('#22c55e');
    } else if (difficulty === 'Medio') {
      backgroundInstance.setHighlightColor('#eab308');
    } else if (difficulty === 'Difficile') {
      backgroundInstance.setHighlightColor('#ef4444');
    }
  };

  filterContainer.querySelectorAll('.diff-pill').forEach(pill => {
    pill.addEventListener('click', (e) => {
      filterContainer.querySelectorAll('.diff-pill').forEach(p => p.classList.remove('active'));
      const target = e.currentTarget as HTMLElement;
      target.classList.add('active');
      selectedDifficulty = target.getAttribute('data-diff') || 'all';
      updateBackgroundHighlight(selectedDifficulty);
      renderCards();
    });
  });

  // Listen to hash changes to auto-select topic if user navigates from the drawer
  const handleHashChange = () => {
    const hash = window.location.hash.substring(1);
    if (!hash) return;
    const targetExercise = config.exercises.find(ex => ex.id === hash);
    if (targetExercise) {
      // Auto-select topic and render
      selectedTopic = targetExercise.topic;
      // Update pills UI
      filterContainer.querySelectorAll('.topic-pill').forEach(p => {
        if (p.getAttribute('data-topic') === selectedTopic) {
          p.classList.add('active');
        } else {
          p.classList.remove('active');
        }
      });
      renderCards();
      
      // Scroll to the card
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  };

  window.addEventListener('hashchange', handleHashChange);

  // Initial render
  renderCards();
  
  // If loaded with a hash in URL
  if (window.location.hash) {
    handleHashChange();
  }
});
