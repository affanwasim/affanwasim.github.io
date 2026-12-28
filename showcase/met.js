// Shows a random artwork from the Metropolitan Museum of Art Collection API.
(() => {
  const endpoint = 'https://collectionapi.metmuseum.org/public/collection/v1/objects';
  const maxTries = 8;

  const button = document.querySelector('#met-button');
  const status = document.querySelector('#met-status');
  const artwork = document.querySelector('#met-artwork');
  let objectIDs;

  async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw Error(`${response.status} ${response.statusText}`);
    }
    return response.json();
  }

  // Many items have no public image and some listed ids return an error, so try a few.
  async function getRandomItem() {
    objectIDs ??= (await getJson(endpoint)).objectIDs;
    let lastError = Error('No item with an image found');
    for (let i = 0; i < maxTries; i++) {
      const id = objectIDs[Math.floor(Math.random() * objectIDs.length)];
      try {
        const item = await getJson(`${endpoint}/${id}`);
        if (item.primaryImageSmall) {
          return item;
        }
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError;
  }

  function displayItem(item) {
    const text = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'artwork-title';
    const link = document.createElement('a');
    link.href = item.objectURL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = item.title || 'Untitled';
    title.append(link);
    text.append(title);
    if (item.artistDisplayName) {
      const artist = document.createElement('div');
      artist.className = 'muted';
      artist.textContent = `by ${item.artistDisplayName}`;
      text.append(artist);
    }

    const image = document.createElement('img');
    image.src = item.primaryImageSmall;
    image.alt = item.title || 'Untitled artwork';
    artwork.replaceChildren(text, image);
  }

  async function showRandomItem() {
    button.disabled = true;
    status.textContent = 'Finding an artwork…';
    try {
      displayItem(await getRandomItem());
      status.textContent = '';
    } catch (err) {
      console.error(err);
      status.textContent = 'Could not fetch a new item. Please try again.';
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener('click', showRandomItem);
  showRandomItem();
})();
