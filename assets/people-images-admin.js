(() => {
  const imageStore = window.OneXPeopleImages;
  const status = document.getElementById('admin-status');
  const loginForm = document.getElementById('admin-login');
  const passwordInput = document.getElementById('admin-password');
  const panel = document.getElementById('image-panel');
  const logoutButton = document.getElementById('admin-logout');
  const resetAllButton = document.getElementById('reset-all-images');
  const cards = Array.from(document.querySelectorAll('[data-image-editor]'));

  function setStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle('error', Boolean(isError));
  }

  function updateCards() {
    const savedImages = imageStore.refresh();
    cards.forEach(card => {
      const key = card.dataset.imageEditor;
      const input = card.querySelector('input[type="url"]');
      const state = card.querySelector('.image-admin-state');
      if (!imageStore.keys.includes(key) || !input || !state) {
        throw new Error(`Image editor "${key}" is missing required configuration.`);
      }
      input.value = savedImages[key] || '';
      state.textContent = savedImages[key]
        ? 'Cloudinary URL saved in this browser'
        : 'Using original photo';
    });
    return savedImages;
  }

  async function requestAuth(method, password) {
    const options = { method, headers: {} };
    if (password !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify({ password });
    }
    const response = await fetch('/api/admin-auth', options);
    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error('Admin API is unavailable. In PowerShell, stop the static server with Ctrl+C, run "npm.cmd run serve", then reload this page.');
    }
    if (!response.ok) {
      throw new Error(result.error || 'Admin sign-in failed.');
    }
    return result;
  }

  function showLogin(message, isError) {
    loginForm.hidden = false;
    panel.hidden = true;
    setStatus(message, isError);
  }

  function showPanel(message) {
    loginForm.hidden = true;
    panel.hidden = false;
    passwordInput.value = '';
    updateCards();
    setStatus(message, false);
  }

  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      await requestAuth('POST', passwordInput.value);
      showPanel('Signed in. Image URLs are saved only in this browser.', false);
    } catch (error) {
      console.error('Admin sign-in failed.', error);
      setStatus(error.message, true);
    } finally {
      submitButton.disabled = false;
    }
  });

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = 'Logging out...';
    try {
      await requestAuth('DELETE');
      showLogin('Signed out.', false);
    } catch (error) {
      console.error('Admin sign-out failed.', error);
      setStatus(error.message, true);
    } finally {
      logoutButton.disabled = false;
      logoutButton.textContent = 'Logout';
    }
  });

  cards.forEach(card => {
    const key = card.dataset.imageEditor;
    const input = card.querySelector('input[type="url"]');
    const preview = card.querySelector('img');
    const saveButton = card.querySelector('[data-save-url]');
    const resetButton = card.querySelector('[data-reset-url]');

    if (!imageStore.keys.includes(key) || !input || !preview || !saveButton || !resetButton) {
      throw new Error(`Image editor "${key}" is missing required configuration.`);
    }

    input.addEventListener('input', () => {
      const value = input.value.trim();
      if (!value) {
        imageStore.refresh();
        return;
      }
      try {
        preview.src = imageStore.validateUrl(value);
      } catch {
        return;
      }
    });

    saveButton.addEventListener('click', () => {
      try {
        imageStore.save(key, input.value);
        updateCards();
        setStatus('Cloudinary URL saved in this browser and applied to this site in this browser.', false);
      } catch (error) {
        console.error(`Could not save the Cloudinary URL for "${key}".`, error);
        setStatus(error.message, true);
      }
    });

    resetButton.addEventListener('click', () => {
      try {
        imageStore.remove(key);
        updateCards();
        setStatus('Original photo restored in this browser.', false);
      } catch (error) {
        console.error(`Could not reset the "${key}" image.`, error);
        setStatus(error.message, true);
      }
    });
  });

  resetAllButton.addEventListener('click', () => {
    if (!window.confirm('Restore all original team and advisor photos in this browser?')) return;
    try {
      imageStore.resetAll();
      updateCards();
      setStatus('All original photos restored in this browser.', false);
    } catch (error) {
      console.error('Could not reset all saved Cloudinary URLs.', error);
      setStatus(error.message, true);
    }
  });

  window.addEventListener('storage', event => {
    if (!panel.hidden && (event.key === imageStore.storageKey || event.key === null)) {
      updateCards();
      setStatus('Cloudinary URL changes from another tab were loaded.', false);
    }
  });

  requestAuth('GET')
    .then(result => {
      if (result.authenticated) {
        showPanel('Signed in. Image URLs are saved only in this browser.', false);
      } else {
        showLogin('Sign in to manage team and advisor photos.', false);
      }
    })
    .catch(error => {
      console.error('Could not check the admin session.', error);
      showLogin(error.message, true);
    });
})();
