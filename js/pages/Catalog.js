// Vortex OTT - Catalog Page Renderer (Movies & Series)
window.Vortex = window.Vortex || {};
window.Vortex.pages = window.Vortex.pages || {};

window.Vortex.pages.Catalog = {
  type: "movie", // default type, overridden by router

  render(type = "movie") {
    this.type = type;
    const container = document.createElement("div");
    container.className = "page-content catalog-page fade-in";

    // Read URL search params
    const hash = window.location.hash;
    const urlParams = new URLSearchParams(hash.includes("?") ? hash.substring(hash.indexOf("?")) : "");
    const preselectedGenre = urlParams.get("genre") || "";
    const preselectedSearch = urlParams.get("search") || "";

    const titleText = this.type === "movie" ? "Movies Cosmos" : "Series Universe";
    const descText = this.type === "movie" 
      ? "Traverse our spherical vault of cinematic masterpieces, galactic adventures, and dimensions of motion."
      : "Enter circular story arcs, multi-season orbital narratives, and cinematic binge-worthy series.";

    // HTML Structure
    container.innerHTML = `
      <section class="catalog-header-section">
        <div class="catalog-ambient-glow"></div>
        <h1 class="catalog-title">${titleText}</h1>
        <p class="catalog-desc">${descText}</p>
        
        <!-- Live Filtering Console -->
        <div class="filters-console">
          <div class="filter-search-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" id="catalog-search" placeholder="Search the system..." value="${preselectedSearch}">
          </div>
          
          <div class="filter-dropdown-wrap">
            <label for="catalog-genre">Genre</label>
            <select id="catalog-genre">
              <option value="">All Spheres</option>
              <option value="Action" ${preselectedGenre === 'Action' ? 'selected' : ''}>Action</option>
              <option value="Sci-Fi" ${preselectedGenre === 'Sci-Fi' ? 'selected' : ''}>Sci-Fi</option>
              <option value="Thriller" ${preselectedGenre === 'Thriller' ? 'selected' : ''}>Thriller</option>
              <option value="Comedy" ${preselectedGenre === 'Comedy' ? 'selected' : ''}>Comedy</option>
              <option value="Horror" ${preselectedGenre === 'Horror' ? 'selected' : ''}>Horror</option>
              <option value="Anime" ${preselectedGenre === 'Anime' ? 'selected' : ''}>Anime</option>
              <option value="Documentary" ${preselectedGenre === 'Documentary' ? 'selected' : ''}>Documentary</option>
              <option value="Romance" ${preselectedGenre === 'Romance' ? 'selected' : ''}>Romance</option>
            </select>
          </div>

          <div class="filter-dropdown-wrap">
            <label for="catalog-sort">Sort By</label>
            <select id="catalog-sort">
              <option value="rating">System Rating</option>
              <option value="year-desc">Recent Orbits</option>
              <option value="year-asc">Classic Orbits</option>
              <option value="title">Alphabetical</option>
            </select>
          </div>
        </div>
      </section>

      <section class="section-container">
        <!-- Dynamic grid container -->
        <div class="catalog-grid" id="catalog-grid-items"></div>
        <div id="catalog-empty-state" class="catalog-empty-state hide">
          <div class="empty-circle-badge">🛸</div>
          <h3>System Out of Orbit</h3>
          <p>No content matches your dynamic query parameters. Please refine your filter matrix.</p>
        </div>
      </section>
    `;

    // Populate data
    setTimeout(() => {
      this.applyFilters(container);
      this.bindEvents(container);
    }, 0);

    return container;
  },

  applyFilters(container) {
    const db = window.Vortex.data || [];
    const searchInput = container.querySelector("#catalog-search").value.toLowerCase().trim();
    const selectedGenre = container.querySelector("#catalog-genre").value;
    const sortBy = container.querySelector("#catalog-sort").value;
    const grid = container.querySelector("#catalog-grid-items");
    const emptyState = container.querySelector("#catalog-empty-state");

    // 1. Filter by content type (movie or series)
    let filtered = db.filter(item => item.type === this.type);

    // 2. Filter by Search Query
    if (searchInput) {
      filtered = filtered.filter(item => 
        item.title.toLowerCase().includes(searchInput) ||
        item.description.toLowerCase().includes(searchInput)
      );
    }

    // 3. Filter by Genre
    if (selectedGenre) {
      filtered = filtered.filter(item => item.genres.includes(selectedGenre));
    }

    // 4. Sort
    if (sortBy === "rating") {
      filtered.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
    } else if (sortBy === "year-desc") {
      filtered.sort((a, b) => b.year - a.year);
    } else if (sortBy === "year-asc") {
      filtered.sort((a, b) => a.year - b.year);
    } else if (sortBy === "title") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    // 5. Render
    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.classList.add("hide");
      emptyState.classList.remove("hide");
      return;
    }

    grid.classList.remove("hide");
    emptyState.classList.add("hide");

    filtered.forEach(item => {
      const card = document.createElement("div");
      card.className = "circle-card fade-in-scale";
      card.dataset.id = item.id;

      // Check if in Watchlist
      const isInWatchlist = window.Vortex.state ? window.Vortex.state.isInWatchlist(item.id) : false;
      const watchlistIcon = isInWatchlist ? "✓" : "+";
      const watchlistText = isInWatchlist ? "In Watchlist" : "Add to Watchlist";

      card.innerHTML = `
        <div class="circle-card-poster-container">
          <div class="card-ring ring-outer"></div>
          <div class="card-ring ring-middle"></div>
          <div class="card-ring ring-inner"></div>
          
          <img src="${item.posterUrl}" alt="${item.title}" class="circle-card-img" onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80'">
          
          <div class="circle-rating-badge">
            <span>${item.rating}</span>
          </div>

          <div class="circle-card-actions">
            <button class="circle-action-btn play-btn" title="Watch Now" data-id="${item.id}">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </button>
            <button class="circle-action-btn watchlist-btn ${isInWatchlist ? 'active' : ''}" title="${watchlistText}" data-id="${item.id}">
              <span>${watchlistIcon}</span>
            </button>
          </div>
        </div>
        <div class="circle-card-info">
          <h3 class="circle-card-title">${item.title}</h3>
          <p class="circle-card-meta">${item.year} &bull; ${item.genres.join(", ")}</p>
        </div>
      `;

      // Handlers
      const poster = card.querySelector(".circle-card-poster-container");
      const title = card.querySelector(".circle-card-title");
      
      const toDetail = () => {
        window.location.hash = `#/detail/${item.id}`;
      };

      poster.addEventListener("click", toDetail);
      title.addEventListener("click", toDetail);

      // Play click
      card.querySelector(".play-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        window.location.hash = `#/detail/${item.id}?autoplay=true`;
      });

      // Watchlist click
      card.querySelector(".watchlist-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        const btn = e.currentTarget;
        if (window.Vortex.state) {
          window.Vortex.state.toggleWatchlist(item.id);
          const active = window.Vortex.state.isInWatchlist(item.id);
          btn.classList.toggle("active", active);
          btn.querySelector("span").textContent = active ? "✓" : "+";
          btn.title = active ? "In Watchlist" : "Add to Watchlist";
          window.dispatchEvent(new CustomEvent("watchlistChanged", { detail: { id: item.id, active } }));
        }
      });

      grid.appendChild(card);
    });
  },

  bindEvents(container) {
    const search = container.querySelector("#catalog-search");
    const genre = container.querySelector("#catalog-genre");
    const sort = container.querySelector("#catalog-sort");

    // Input listening
    search.addEventListener("input", () => this.applyFilters(container));
    genre.addEventListener("change", () => this.applyFilters(container));
    sort.addEventListener("change", () => this.applyFilters(container));

    // Listen to global watchlist updates to keep buttons synchronized
    window.addEventListener("watchlistChanged", (e) => {
      const { id, active } = e.detail;
      const cards = container.querySelectorAll(`.circle-card[data-id="${id}"]`);
      cards.forEach(card => {
        const btn = card.querySelector(".watchlist-btn");
        if (btn) {
          btn.classList.toggle("active", active);
          btn.querySelector("span").textContent = active ? "✓" : "+";
        }
      });
    });
  }
};
