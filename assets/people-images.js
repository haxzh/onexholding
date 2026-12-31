(() => {
  const imageKeys = Object.freeze([
    'emad',
    'sunny',
    'nuzair',
    'anja',
    'advisor-strategy',
    'advisor-finance',
    'advisor-tech'
  ]);
  const validKeys = new Set(imageKeys);
  const storageKey = 'onex-people-image-urls-v1';
  let savedImages = {};

  function validateUrl(value) {
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error('Paste a Cloudinary image URL.');
    }

    let url;
    try {
      url = new URL(value.trim());
    } catch {
      throw new Error('Enter a valid Cloudinary URL.');
    }

    if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com' ||
        url.username || url.password || !/\/image\/upload\//.test(url.pathname)) {
      throw new Error('Use a secure res.cloudinary.com image delivery URL.');
    }
    return url.href;
  }

  function readSavedImages() {
    let stored;
    try {
      stored = window.localStorage.getItem(storageKey);
    } catch (error) {
      console.error('Could not read saved Cloudinary URLs from this browser.', error);
      return {};
    }
    if (!stored) return {};

    let parsed;
    try {
      parsed = JSON.parse(stored);
    } catch (error) {
      console.error('Saved Cloudinary URL data is invalid.', error);
      return {};
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      console.error('Saved Cloudinary URL data has an invalid shape.');
      return {};
    }

    const images = {};
    Object.entries(parsed).forEach(([key, value]) => {
      if (!validKeys.has(key)) {
        console.error(`Unknown saved image key: ${key}`);
        return;
      }
      try {
        images[key] = validateUrl(value);
      } catch (error) {
        console.error(`Saved Cloudinary URL for "${key}" is invalid.`, error);
      }
    });
    return images;
  }

  function applyImages() {
    document.querySelectorAll('img[data-image-key]').forEach(image => {
      const key = image.dataset.imageKey;
      if (!validKeys.has(key)) {
        console.error(`Unknown team or advisor image key: ${key}`);
        return;
      }
      if (!image.dataset.defaultSrc) {
        image.dataset.defaultSrc = image.getAttribute('src') || '';
      }
      image.onerror = null;
      if (savedImages[key]) {
        image.src = savedImages[key];
        image.onerror = () => {
          console.error(`Could not load the saved Cloudinary image for "${key}".`);
          image.onerror = null;
          image.src = image.dataset.defaultSrc;
        };
      } else {
        image.src = image.dataset.defaultSrc;
      }
    });
  }

  function writeImages(images) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(images));
    } catch (error) {
      console.error('Could not save Cloudinary URLs in this browser.', error);
      throw new Error('Browser storage is unavailable. Cloudinary URL was not saved.', { cause: error });
    }
    savedImages = images;
    applyImages();
    if (channel) channel.postMessage('refresh');
    return { ...savedImages };
  }

  function refresh() {
    savedImages = readSavedImages();
    applyImages();
    return { ...savedImages };
  }

  const channel = typeof BroadcastChannel === 'function'
    ? new BroadcastChannel('onex-people-image-urls')
    : null;
  if (channel) {
    channel.addEventListener('message', event => {
      if (event.data === 'refresh') refresh();
    });
  }

  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) refresh();
  });

  window.OneXPeopleImages = Object.freeze({
    keys: imageKeys,
    storageKey,
    validateUrl,
    refresh,
    getSavedImages() {
      return { ...savedImages };
    },
    save(key, value) {
      if (!validKeys.has(key)) throw new Error(`Unknown image key: ${key}`);
      savedImages = readSavedImages();
      return writeImages({ ...savedImages, [key]: validateUrl(value) });
    },
    remove(key) {
      if (!validKeys.has(key)) throw new Error(`Unknown image key: ${key}`);
      savedImages = readSavedImages();
      const images = { ...savedImages };
      delete images[key];
      return writeImages(images);
    },
    resetAll() {
      return writeImages({});
    }
  });

  refresh();
})();
