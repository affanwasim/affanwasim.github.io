// Searches Harry Potter characters by name with the Potter DB REST API.
(() => {
  const endpoint = 'https://api.potterdb.com/v1/characters';

  const form = document.querySelector('#potter-form');
  const input = document.querySelector('#potter-input');
  const status = document.querySelector('#potter-status');
  const results = document.querySelector('#potter-results');
  let latestSearch = 0; // ignores answers to searches that were replaced or cleared

  async function searchCharacters(query) {
    const response = await fetch(`${endpoint}?filter[name_cont]=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw Error(`${response.status} ${response.statusText}`);
    }
    return response.json();
  }

  function noImage() {
    const box = document.createElement('div');
    box.className = 'no-image';
    box.textContent = 'No image';
    return box;
  }

  function createResult({ name, wiki, species, born, image }) {
    const item = document.createElement('li');
    if (image) {
      const picture = document.createElement('img');
      picture.src = image;
      picture.alt = name;
      picture.loading = 'lazy';
      picture.addEventListener('error', () => picture.replaceWith(noImage()));
      item.append(picture);
    } else {
      item.append(noImage());
    }

    const link = document.createElement('a');
    link.href = wiki;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = name;
    item.append(link);

    for (const [label, value] of [['Species', species], ['Born', born]]) {
      const line = document.createElement('div');
      line.textContent = `${label}: ${value || 'Unknown'}`;
      item.append(line);
    }
    return item;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) {
      return;
    }
    const search = ++latestSearch;
    results.replaceChildren();
    status.textContent = 'Searching…';
    try {
      const { data, meta } = await searchCharacters(query);
      if (search !== latestSearch) {
        return;
      }
      const total = meta?.pagination?.records ?? data.length;
      results.replaceChildren(...data.map((character) => createResult(character.attributes)));
      if (data.length === 0) {
        status.textContent = 'No results found. Try different keywords.';
      } else if (total > data.length) {
        status.textContent = `Showing the first ${data.length} of ${total} characters`;
      } else {
        status.textContent = `${total} character${total === 1 ? '' : 's'} found`;
      }
    } catch (err) {
      if (search === latestSearch) {
        console.error(err);
        status.textContent = 'The search failed. Please try again.';
      }
    }
  });

  form.addEventListener('reset', () => {
    latestSearch++;
    results.replaceChildren();
    status.textContent = '';
  });
})();
