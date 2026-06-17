// Vortex OTT - Redesigned High-Energy Home Page Renderer
window.Vortex = window.Vortex || {};
window.Vortex.pages = window.Vortex.pages || {};

window.Vortex.pages.Home = {
  featuredItems: [],
  currentIndex: 0,
  slideshowInterval: null,

  render() {
    const container = document.createElement("div");
    container.className = "page-content home-page fade-in";

    // 1. Grab first 6 items for the Hero Orbit system
    const db = window.Vortex.data || [];
    this.featuredItems = db.slice(0, 6);
    this.currentIndex = 0;

    const featured = this.featuredItems[this.currentIndex] || db[0];

    // Check if featured is in watchlist
    const isInWatchlist = window.Vortex.state ? window.Vortex.state.isInWatchlist(featured.id) : false;
    const wlText = isInWatchlist ? "✓ Saved" : "+ Add to Watchlist";
    const wlClass = isInWatchlist ? "active" : "";

    // 2. Hero Section HTML
    const heroHTML = `
      <section class="hero-section" id="hero-slideshow-container">
        <!-- Intense red glow backdrop meshes -->
        <div class="hero-ambient-glow"></div>
        <div class="hero-glow-accent-left"></div>
        
        <!-- Left Side: Cinematic Copy & Actions -->
        <div class="hero-content">
          <div class="featured-badge">🔥 TOP STREAMING EXPERIENCE</div>
          <h1 class="hero-title">STREAM BEYOND ORDINARY</h1>
          <h2 class="hero-movie-title" id="hero-title-text">${featured.title}</h2>
          
          <div class="hero-meta" id="hero-meta-panel">
            <span class="hero-rating-pill">⭐ ${featured.rating}</span>
            <span>${featured.year}</span>
            <span>${featured.duration}</span>
            <span>${featured.genres.join(" &bull; ")}</span>
          </div>
          
          <p class="hero-desc" id="hero-desc-text">${featured.description}</p>
          
          <div class="hero-actions">
            <button class="vortex-btn btn-primary hero-watch-now" data-id="${featured.id}">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              Watch Now
            </button>
            <button class="vortex-btn btn-secondary hero-add-watchlist ${wlClass}" data-id="${featured.id}" id="hero-watchlist-btn">
              ${wlText}
            </button>
            <button class="vortex-btn btn-glass" onclick="window.location.hash='#/movies'" style="border-radius: 50px;">
              Explore Movies
            </button>
          </div>
        </div>

        <!-- Right Side: Circular Solar System Portal -->
        <div class="hero-orbit-system">
          <div class="hero-vortex-portal">
            <div class="vortex-ring ring-1"></div>
            <div class="vortex-ring ring-2"></div>
            <div class="vortex-ring ring-3"></div>
            <div class="vortex-ring ring-4"></div>
            
            <!-- Center movie poster (Sun) -->
            <div class="hero-poster-circle" id="hero-poster-sun" style="background-image: url('${featured.posterUrl}')">
              <div class="hero-play-button-overlay" data-id="${featured.id}">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>
          </div>

          <!-- Orbiting planets (5 smaller poster circles) -->
          <div class="hero-orbit-planets" id="hero-orbit-planets-container">
            ${this.renderOrbitingPlanets()}
          </div>
        </div>
      </section>
    `;

    // 3. Genre Bubbles Section
    const genres = ["Action", "Sci-Fi", "Thriller", "Comedy", "Horror", "Anime", "Documentary"];
    const genreBubblesHTML = `
      <section class="section-container genre-bubbles-section">
        <h2 class="section-title">Explore by Orb</h2>
        <div class="genre-bubble-list">
          ${genres.map(genre => `
            <div class="genre-bubble" data-genre="${genre}">
              <div class="genre-bubble-circle">
                <div class="genre-bubble-glow"></div>
                <span class="genre-icon">${this.getGenreIcon(genre)}</span>
              </div>
              <span class="genre-label">${genre}</span>
            </div>
          `).join("")}
        </div>
      </section>
    `;

    // 4. Content Containers Setup
    container.innerHTML = `
      ${heroHTML}
      
      <!-- Continue Watching Section -->
      <section class="section-container continue-watching-section hide">
        <h2 class="section-title">Continue Watching</h2>
        <div id="continue-watching-carousel"></div>
      </section>

      ${genreBubblesHTML}

      <!-- Trending Section -->
      <section class="section-container">
        <h2 class="section-title">Trending Reels</h2>
        <div id="trending-carousel"></div>
      </section>

      <!-- Featured Collections Section (Promo / Grid) -->
      <section class="section-container collections-section">
        <div class="glass-promo-card">
          <div class="promo-content">
            <h3>Exclusive Series Bundle</h3>
            <p>Dive deep into our curated selections of interconnected sci-fi universes. Experience seamless stories told in full dimensional resolution.</p>
            <button class="vortex-btn btn-primary" onclick="window.location.hash='#/pricing'">Unlock Premium Access</button>
          </div>
          <div class="promo-circles-graphic">
            <div class="graphic-circle circle-a"></div>
            <div class="graphic-circle circle-b"></div>
            <div class="graphic-circle circle-c"></div>
          </div>
        </div>
      </section>

      <!-- Top 10 Section -->
      <section class="section-container top-10-section">
        <h2 class="section-title">Top 10 Global Orbits</h2>
        <div class="top-10-grid" id="top-10-list"></div>
      </section>

      <!-- New Releases Section -->
      <section class="section-container">
        <h2 class="section-title">Fresh Releases</h2>
        <div id="new-releases-carousel"></div>
      </section>
    `;

    // 5. Render Carousels after inserting HTML into document
    setTimeout(() => {
      this.populateCarousels(container, db);
      this.bindActions(container);
      this.startSlideshow(container);
    }, 0);

    return container;
  },

  renderOrbitingPlanets() {
    // Return HTML string for the other 5 movie planets
    const orbitItems = this.featuredItems
      .map((item, idx) => ({ item, idx }))
      .filter(x => x.idx !== this.currentIndex);

    // Pentagon absolute offset points (x and y radius offsets around center)
    const orbitPositions = [
      { x: 195, y: -10 },
      { x: 60, y: 180 },
      { x: -160, y: 110 },
      { x: -160, y: -120 },
      { x: 60, y: -190 }
    ];

    return orbitItems.map((o, idx) => {
      const pos = orbitPositions[idx];
      return `
        <div class="orbit-planet-card float-slow" data-index="${o.idx}" style="top: calc(50% + ${pos.y}px); left: calc(50% + ${pos.x}px); animation-delay: ${idx * 0.4}s;">
          <div class="planet-ring-glow"></div>
          <img src="${o.item.posterUrl}" alt="${o.item.title}" class="planet-img" onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&q=80'">
          <div class="planet-tooltip">${o.item.title}</div>
        </div>
      `;
    }).join("");
  },

  getGenreIcon(genre) {
    switch(genre) {
      case "Action": return "💥";
      case "Sci-Fi": return "🚀";
      case "Thriller": return "⚡";
      case "Comedy": return "🎭";
      case "Horror": return "👁️";
      case "Anime": return "⭐";
      case "Documentary": return "🌌";
      default: return "🎬";
    }
  },

  populateCarousels(container, db) {
    const carouselRenderer = window.Vortex.CircularCarousel;
    if (!carouselRenderer) return;

    // A. Continue Watching
    const continueItems = db.filter(item => item.continueProgress !== undefined);
    const continueSec = container.querySelector(".continue-watching-section");
    if (continueItems.length > 0) {
      continueSec.classList.remove("hide");
      carouselRenderer.render(continueItems, container.querySelector("#continue-watching-carousel"));
    }

    // B. Trending
    const trendingItems = db.filter(item => item.isTrending);
    carouselRenderer.render(trendingItems, container.querySelector("#trending-carousel"));

    // C. New Releases
    const newItems = db.filter(item => item.isNewRelease);
    carouselRenderer.render(newItems, container.querySelector("#new-releases-carousel"));

    // D. Top 10 Global Orbits
    const top10Container = container.querySelector("#top-10-list");
    if (top10Container) {
      const top10Items = [...db].sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating)).slice(0, 10);
      
      top10Items.forEach((item, index) => {
        const itemEl = document.createElement("div");
        itemEl.className = "top-10-card";
        
        itemEl.innerHTML = `
          <div class="top-10-number-outline">${index + 1}</div>
          <div class="top-10-circle-card" data-id="${item.id}">
            <div class="card-ring ring-outer"></div>
            <img src="${item.posterUrl}" alt="${item.title}" onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80'">
            <div class="top-10-rating-badge">${item.rating}</div>
            <div class="top-10-hover-title">
              <h4>${item.title}</h4>
            </div>
          </div>
        `;

        itemEl.querySelector(".top-10-circle-card").addEventListener("click", () => {
          window.location.hash = `#/detail/${item.id}`;
        });

        top10Container.appendChild(itemEl);
      });
    }
  },

  startSlideshow(container) {
    if (this.slideshowInterval) {
      clearInterval(this.slideshowInterval);
    }

    this.slideshowInterval = setInterval(() => {
      // Cleanup check
      const activeEl = document.getElementById("hero-slideshow-container");
      if (!activeEl) {
        clearInterval(this.slideshowInterval);
        this.slideshowInterval = null;
        return;
      }

      this.currentIndex = (this.currentIndex + 1) % this.featuredItems.length;
      this.transitionHero(this.currentIndex, container);
    }, 7000); // cycle every 7 seconds
  },

  transitionHero(index, container) {
    const heroSection = container.querySelector(".hero-section");
    if (!heroSection) return;

    const item = this.featuredItems[index];
    if (!item) return;

    // Fade and scale out components
    heroSection.classList.add("hero-slide-transitioning");

    setTimeout(() => {
      // 1. Update center poster sun
      const poster = heroSection.querySelector("#hero-poster-sun");
      if (poster) {
        poster.style.backgroundImage = `url('${item.posterUrl}')`;
        poster.querySelector(".hero-play-button-overlay").dataset.id = item.id;
      }

      // 2. Update copy details
      const title = heroSection.querySelector("#hero-title-text");
      if (title) title.textContent = item.title;

      const meta = heroSection.querySelector("#hero-meta-panel");
      if (meta) {
        meta.innerHTML = `
          <span class="hero-rating-pill">⭐ ${item.rating}</span>
          <span>${item.year}</span>
          <span>${item.duration}</span>
          <span>${item.genres.join(" &bull; ")}</span>
        `;
      }

      const desc = heroSection.querySelector("#hero-desc-text");
      if (desc) desc.textContent = item.description;

      // 3. Update action buttons
      const playBtn = heroSection.querySelector(".hero-watch-now");
      if (playBtn) playBtn.dataset.id = item.id;

      const wlBtn = heroSection.querySelector("#hero-watchlist-btn");
      if (wlBtn) {
        wlBtn.dataset.id = item.id;
        const isInWatchlist = window.Vortex.state ? window.Vortex.state.isInWatchlist(item.id) : false;
        wlBtn.classList.toggle("active", isInWatchlist);
        wlBtn.textContent = isInWatchlist ? "✓ Saved" : "+ Add to Watchlist";
      }

      // 4. Re-render Orbiting Planet Cards around new currentIndex
      const planetsContainer = heroSection.querySelector("#hero-orbit-planets-container");
      if (planetsContainer) {
        planetsContainer.innerHTML = this.renderOrbitingPlanets();
      }

      // 5. Fade back in
      heroSection.classList.remove("hero-slide-transitioning");
    }, 400);
  },

  bindActions(container) {
    const heroSection = container.querySelector(".hero-section");

    // A. Hero play overlays
    heroSection.addEventListener("click", (e) => {
      const playOverlay = e.target.closest(".hero-play-button-overlay");
      const watchNowBtn = e.target.closest(".hero-watch-now");
      
      const target = playOverlay || watchNowBtn;
      if (target) {
        const id = target.dataset.id;
        window.location.hash = `#/detail/${id}?autoplay=true`;
      }
    });

    // B. Hero watchlist button action
    const wlBtn = heroSection.querySelector("#hero-watchlist-btn");
    wlBtn.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.id;
      if (window.Vortex.state) {
        window.Vortex.state.toggleWatchlist(id);
        const active = window.Vortex.state.isInWatchlist(id);
        wlBtn.classList.toggle("active", active);
        wlBtn.innerHTML = active ? "✓ Saved" : "+ Add to Watchlist";
        window.dispatchEvent(new CustomEvent("watchlistChanged", { detail: { id, active } }));
      }
    });

    // C. Orbiting Planet click (swaps to center and resets timer)
    const planetsContainer = heroSection.querySelector("#hero-orbit-planets-container");
    planetsContainer.addEventListener("click", (e) => {
      const planet = e.target.closest(".orbit-planet-card");
      if (!planet) return;

      const idx = parseInt(planet.dataset.index);
      if (idx === this.currentIndex) return;

      this.currentIndex = idx;
      this.transitionHero(this.currentIndex, container);
      this.startSlideshow(container); // Reset timer
    });

    // D. Genre Bubbles click
    const bubbles = container.querySelectorAll(".genre-bubble");
    bubbles.forEach(bubble => {
      bubble.addEventListener("click", (e) => {
        const genre = e.currentTarget.dataset.genre;
        window.location.hash = `#/movies?genre=${encodeURIComponent(genre)}`;
      });
    });
  }
};
