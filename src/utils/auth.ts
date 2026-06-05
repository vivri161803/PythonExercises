const KEYWORD = 'tutoraggio2026'; // Modifica qui la parola chiave

export function areSolutionsUnlocked(): boolean {
  return localStorage.getItem('solutions_unlocked') === 'true';
}

export function tryUnlockSolutions(input: string): boolean {
  if (input.trim() === KEYWORD) {
    localStorage.setItem('solutions_unlocked', 'true');
    window.dispatchEvent(new CustomEvent('solutions-status-changed', { detail: { unlocked: true } }));
    return true;
  }
  return false;
}

export function lockSolutions(): void {
  localStorage.removeItem('solutions_unlocked');
  window.dispatchEvent(new CustomEvent('solutions-status-changed', { detail: { unlocked: false } }));
}
