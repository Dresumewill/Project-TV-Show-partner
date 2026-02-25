// You can edit ALL of the code here
const shows = [
  { id: 82, name: "Game of Thrones" },
  { id: 431, name: "Friends" },
  { id: 169, name: "Breaking Bad" },
  { id: 4, name: "Arrow" },
  { id: 73, name: "The Walking Dead" }
];

let allEpisodes = []; 

function setup() {
  const rootElem = document.getElementById("root");
  
  // 1. Create a persistent Header for controls
  const controls = document.createElement("section");
  controls.id = "controls";
  
  // 2. Create a dedicated container for episodes (so we don't wipe the search bar)
  const episodeContainer = document.createElement("div");
  episodeContainer.id = "episodes-container";

  rootElem.append(controls, episodeContainer);

  createShowSelector(controls);
  createSearchBar(controls);
  createUtilityButtons(controls); // Unique: Sort & Shuffle
  
  loadShowEpisodes(shows[0].id); 
}

// UNIQUE: Added Sorting and Shuffle functionality
function createUtilityButtons(container) {
  const wrapper = document.createElement("div");
  wrapper.className = "utility-wrapper";

  // Shuffle Button
  const shuffleBtn = document.createElement("button");
  shuffleBtn.textContent = "🎲 Surprise Me!";
  shuffleBtn.onclick = () => {
    const randomEp = allEpisodes[Math.floor(Math.random() * allEpisodes.length)];
    makePageForEpisodes([randomEp]);
    document.getElementById("search-input").value = "";
  };

  // Sort Selector
  const sortSelect = document.createElement("select");
  sortSelect.id = "sort-selector";
  sortSelect.innerHTML = `
    <option value="default">Sort by: Release Date</option>
    <option value="rating">Sort by: Highest Rated</option>
  `;
  
  sortSelect.addEventListener("change", (e) => {
    let sorted = [...allEpisodes];
    if (e.target.value === "rating") {
      sorted.sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
    }
    makePageForEpisodes(sorted);
  });

  wrapper.append(shuffleBtn, sortSelect);
  container.appendChild(wrapper);
}

function createShowSelector(container) {
  const select = document.createElement("select");
  select.id = "show-selector";

  shows.forEach(show => {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    select.appendChild(option);
  });

  container.appendChild(select);

  select.addEventListener("change", e => {
    loadShowEpisodes(parseInt(e.target.value));
    document.getElementById("search-input").value = "";
  });
}

function createSearchBar(container) {
  const input = document.createElement("input");
  input.id = "search-input";
  input.type = "text";
  input.placeholder = "Search episodes...";

  container.appendChild(input);

  input.addEventListener("input", e => {
    const query = e.target.value.toLowerCase();
    const filtered = allEpisodes.filter(ep => {
      const code = getEpisodeCode(ep.season, ep.number).toLowerCase();
      return ep.name.toLowerCase().includes(query) || 
             (ep.summary && ep.summary.toLowerCase().includes(query)) || 
             code.includes(query);
    });
    makePageForEpisodes(filtered);
  });
}

async function loadShowEpisodes(showId) {
  const container = document.getElementById("episodes-container");
  container.innerHTML = `<p class="loading">Loading episodes...</p>`;

  try {
    const res = await fetch(`https://api.tvmaze.com/shows/${showId}/episodes`);
    const episodes = await res.json();
    allEpisodes = episodes;
    
    // Reset sort selector to default on new show load
    document.getElementById("sort-selector").value = "default";
    makePageForEpisodes(episodes);
  } catch (err) {
    container.innerHTML = `<p>Error loading episodes. Please try again later.</p>`;
  }
}

function getEpisodeCode(s, n) {
  return `S${String(s).padStart(2, "0")}E${String(n).padStart(2, "0")}`;
}

function makePageForEpisodes(episodeList) {
  const container = document.getElementById("episodes-container");
  container.innerHTML = ""; 

  episodeList.forEach(episode => {
    const episodeDiv = document.createElement("div");
    episodeDiv.className = "episode";

    const code = getEpisodeCode(episode.season, episode.number);
    const rating = episode.rating?.average ? `⭐ ${episode.rating.average}` : "No rating";

    episodeDiv.innerHTML = `
      <div class="episode-header">
        <span class="rating-badge">${rating}</span>
        <h2>${code} - ${episode.name}</h2>
      </div>
      ${episode.image ? `<img src="${episode.image.medium}" alt="${episode.name}">` : ""}
      <div class="summary">
        ${episode.summary || "No summary available."}
      </div>
      <a href="${episode.url}" target="_blank" class="view-link">View on TVMaze</a>
    `;

    container.appendChild(episodeDiv);
  });
}

window.onload = setup;