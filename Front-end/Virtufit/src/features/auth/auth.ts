import {byId, clearNote, showNote} from '../../lib/dom';
import {removeItem, saveJson} from '../../lib/storage';
import {showToast} from '../../lib/toast';
import {appState, STORAGE_KEYS, type AuthMode, type User} from '../../state/appState';
import {showView} from '../navigation';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The top-right button reads "Log in" or "<name> · Sign out". */
function updateHeaderButton(): void {
  const button = byId('header-auth-btn');
  const user = appState.user;
  button.textContent = user?.name ? `${user.name} · Sign out` : 'Log in';
}

function signIn(user: User): void {
  appState.user = user;
  saveJson(STORAGE_KEYS.user, user);
  updateHeaderButton();
}

function setAuthMode(mode: AuthMode): void {
  appState.authMode = mode;
  const isSignup = mode === 'signup';

  const signinTab = byId('auth-tab-signin');
  const signupTab = byId('auth-tab-signup');
  signinTab.classList.toggle('active', !isSignup);
  signinTab.setAttribute('aria-selected', String(!isSignup));
  signupTab.classList.toggle('active', isSignup);
  signupTab.setAttribute('aria-selected', String(isSignup));

  byId('auth-username-group').style.display = isSignup ? 'flex' : 'none';
  byId('auth-submit-btn').textContent = isSignup ? 'Create account' : 'Sign in';
  clearNote(byId('auth-message'));
}

/** Checks the form and returns an error message, or null if everything looks fine. */
function validateForm(email: string, password: string, username: string): string | null {
  if (appState.authMode === 'signup' && username.length < 2) return 'Please enter a username (at least 2 characters).';
  if (!EMAIL_PATTERN.test(email)) return 'Please enter a valid email address.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

function handleSubmit(event: SubmitEvent): void {
  event.preventDefault();
  const message = byId('auth-message');
  message.classList.remove('visible', 'error');

  const email = byId<HTMLInputElement>('auth-email').value.trim();
  const password = byId<HTMLInputElement>('auth-password').value;
  const username = byId<HTMLInputElement>('auth-username').value.trim();

  const problem = validateForm(email, password, username);
  if (problem) {
    message.textContent = problem;
    message.classList.add('visible', 'error');
    return;
  }

  const displayName = appState.authMode === 'signup' ? username : email.split('@')[0];
  signIn({name: displayName, email});
  showToast(`Welcome, ${displayName}`);
  showView('studio');
}

export function setupAuth(): void {
  // There is no real backend: the account only lives in this browser.
  byId('header-auth-btn').addEventListener('click', () => {
    if (appState.user) {
      appState.user = null;
      removeItem(STORAGE_KEYS.user);
      updateHeaderButton();
      showToast('Signed out');
    } else {
      showView('auth');
    }
  });

  byId('auth-tab-signin').addEventListener('click', () => setAuthMode('signin'));
  byId('auth-tab-signup').addEventListener('click', () => setAuthMode('signup'));
  byId('auth-form').addEventListener('submit', (event) => handleSubmit(event as SubmitEvent));

  byId('btn-google-auth').addEventListener('click', () => {
    signIn({name: 'Atelier Guest', email: 'guest@virtufit.salon'});
    showToast('Signed in with Google');
    showView('studio');
  });

  updateHeaderButton();
}
