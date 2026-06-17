// Vortex OTT - Watchlist Page Renderer
window.Vortex = window.Vortex || {};
window.Vortex.pages = window.Vortex.pages || {};

window.Vortex.pages.Watchlist = {
  render() {
    const container = document.createElement("div");
    container.className = "page-content watchlist-page fade-in";

    container.innerHTML = `
      <section class="watchlist-header-section">
        <div class="watchlist-ambient-glow"></div>
        <h1 class="watchlist-title">Your Gravity Well</h1>
        <p class="watchlist-desc">A collection of titles you have caught in your local gravitational orbit. Tap cards to dive back in.</p>
      </section>

      <section class="section-container">
        <!-- Watchlist items grid -->
        <div class="catalog-grid" id="watchlist-grid"></div>
        
        <!-- Empty Watchlist state -->
        <div id="watchlist-empty" class="catalog-empty-state hide">
          <div class="empty-circle-badge">🌌</div>
          <h3>Your Gravity Well is Empty</h3>
          <p>No cinematic entities have been captured yet. Head back to the Cosmos to pull titles into your orbit.</p>
          <button class="vortex-btn btn-primary" onclick="window.location.hash='#/movies'">Traverse Cosmos</button>
        </div>
      </section>
    `;

    setTimeout(() => {
      this.populateWatchlist(container);
      this.bindEvents(container);
    }, 0);

    return container;
  },

  populateWatchlist(container) {
    const grid = container.querySelector("#watchlist-grid");
    const emptyState = container.querySelector("#watchlist-empty");
    if (!grid || !emptyState) return;

    const db = window.Vortex.data || [];
    const watchlistIds = window.Vortex.state ? window.Vortex.state.getWatchlist() : [];
    
    // Filter database for saved IDs
    const items = db.filter(item => watchlistIds.includes(item.id));

    grid.innerHTML = "";

    if (items.length === 0) {
      grid.classList.add("hide");
      emptyState.classList.remove("hide");
      return;
    }

    grid.classList.remove("hide");
    emptyState.classList.add("hide");

    items.forEach(item => {
      const card = document.createElement("div");
      card.className = "circle-card fade-in-scale";
      card.dataset.id = item.id;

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
            <button class="circle-action-btn watchlist-btn active" title="Remove from Watchlist" data-id="${item.id}">
              <span>✓</span>
            </button>
          </div>
        </div>
        <div class="circle-card-info">
          <h3 class="circle-card-title">${item.title}</h3>
          <p class="circle-card-meta">${item.year} &bull; ${item.genres.join(", ")} &bull; ${item.type === 'movie' ? 'Movie' : 'Series'}</p>
        </div>
      `;

      // Event handlers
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

      // Watchlist remove click
      card.querySelector(".watchlist-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        if (window.Vortex.state) {
          window.Vortex.state.toggleWatchlist(item.id);
          // Rerender watchlist grid immediately to animate out
          card.classList.add("scale-out");
          setTimeout(() => {
            card.remove();
            // Check if empty now
            const currentWatchlist = window.Vortex.state.getWatchlist();
            if (currentWatchlist.length === 0) {
              grid.classList.add("hide");
              emptyState.classList.remove("hide");
            }
          }, 300);
          window.dispatchEvent(new CustomEvent("watchlistChanged", { detail: { id: item.id, active: false } }));
        }
      });

      grid.appendChild(card);
    });
  },

  bindEvents(container) {
    // Listen to global changes just in case (e.g. if updated from detail pages)
    window.addEventListener("watchlistChanged", () => {
      // Re-populate the list if active
      if (window.location.hash === "#/watchlist") {
        this.populateWatchlist(container);
      }
    });
  }
};
