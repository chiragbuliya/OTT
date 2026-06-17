// Vortex OTT - Movie/Show Detail Page Renderer
window.Vortex = window.Vortex || {};
window.Vortex.pages = window.Vortex.pages || {};

window.Vortex.pages.Detail = {
  render(id) {
    const container = document.createElement("div");
    container.className = "page-content detail-page fade-in";

    const db = window.Vortex.data || [];
    const item = db.find(x => x.id === id) || db[0];

    // Check query params for autoplay
    const hash = window.location.hash;
    const isAutoplay = hash.includes("autoplay=true");

    const isInWatchlist = window.Vortex.state ? window.Vortex.state.isInWatchlist(item.id) : false;
    const wlIcon = isInWatchlist ? "✓" : "+";
    const wlText = isInWatchlist ? "Saved to Watchlist" : "Add to Watchlist";

    // Setup HTML Layout
    container.innerHTML = `
      <div class="detail-ambient-glow" style="background-image: radial-gradient(circle, rgba(255, 10, 52, 0.25) 0%, transparent 60%);"></div>

      <div class="detail-grid-layout">
        <!-- Left Column: Circular media container / Player -->
        <div class="detail-media-column">
          <div class="detail-player-orbit">
            <div class="player-ring ring-1"></div>
            <div class="player-ring ring-2"></div>
            <div class="player-ring ring-3"></div>
            
            <!-- Dynamic circular media window -->
            <div class="detail-media-circle" id="media-window">
              <!-- Poster state -->
              <div class="player-poster-state ${isAutoplay ? 'hide' : ''}" style="background-image: url('${item.posterUrl}')">
                <button class="detail-play-trigger" id="detail-play-btn">
                  <svg viewBox="0 0 24 24" width="48" height="48" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                </button>
              </div>

              <!-- Simulated video state -->
              <div class="player-video-state ${isAutoplay ? '' : 'hide'}">
                <video id="simulated-video" loop muted playsinline>
                  <source src="https://assets.mixkit.co/videos/preview/mixkit-nebula-in-outer-space-40509-large.mp4" type="video/mp4">
                  Your browser does not support the video tag.
                </video>
                <div class="player-video-controls">
                  <button class="video-ctrl-btn" id="video-toggle-play">❚❚</button>
                  <button class="video-ctrl-btn" id="video-toggle-mute">🔊</button>
                  <button class="video-ctrl-btn" id="video-stop">✕</button>
                </div>
                <!-- Interactive orbital slider overlay -->
                <div class="video-time-overlay">
                  <span id="video-time-elapsed">00:00</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Meta details -->
        <div class="detail-info-column">
          <div class="detail-genres">
            ${item.genres.map(g => `<span class="detail-genre-tag" onclick="window.location.hash='#/movies?genre=${encodeURIComponent(g)}'">${g}</span>`).join("")}
          </div>
          <h1 class="detail-title">${item.title}</h1>
          
          <div class="detail-meta">
            <span class="detail-rating">⭐ ${item.rating}</span>
            <span class="detail-meta-item">${item.year}</span>
            <span class="detail-meta-item">${item.duration}</span>
            <span class="detail-meta-item type-item">${item.type === 'movie' ? 'Movie' : 'Original Series'}</span>
          </div>

          <p class="detail-description">${item.description}</p>

          <div class="detail-actions">
            <button class="vortex-btn btn-primary" id="action-watch-now">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              Watch Now
            </button>
            <button class="vortex-btn btn-secondary" id="action-trailer">
              🎞️ Watch Trailer
            </button>
            <button class="vortex-btn btn-glass icon-only-btn ${isInWatchlist ? 'active' : ''}" id="action-watchlist" title="${wlText}">
              <span class="btn-wl-icon">${wlIcon}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Cast Section -->
      ${item.cast && item.cast.length > 0 ? `
        <section class="section-container detail-cast-section">
          <h2 class="section-title">Orbital Cast</h2>
          <div class="cast-row">
            ${item.cast.map(c => `
              <div class="cast-member-card">
                <div class="cast-avatar-circle">
                  <img src="${c.avatar}" alt="${c.name}" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80'">
                </div>
                <div class="cast-info">
                  <h4>${c.name}</h4>
                  <p>${c.role}</p>
                </div>
              </div>
            `).join("")}
          </div>
        </section>
      ` : ""}

      <!-- Similar Content Section -->
      <section class="section-container similar-section">
        <h2 class="section-title">Similar Celestial Bodies</h2>
        <div id="similar-carousel-container"></div>
      </section>
    `;

    // Initialize events and carousel
    setTimeout(() => {
      this.initMediaActions(container, item);
      this.renderSimilarContent(container, item, db);
    }, 0);

    return container;
  },

  initMediaActions(container, item) {
    const playBtn = container.querySelector("#detail-play-btn");
    const watchNowBtn = container.querySelector("#action-watch-now");
    const trailerBtn = container.querySelector("#action-trailer");
    const watchlistBtn = container.querySelector("#action-watchlist");
    const mediaWindow = container.querySelector("#media-window");
    const posterState = container.querySelector(".player-poster-state");
    const videoState = container.querySelector(".player-video-state");
    const video = container.querySelector("#simulated-video");

    const togglePlayBtn = container.querySelector("#video-toggle-play");
    const toggleMuteBtn = container.querySelector("#video-toggle-mute");
    const stopBtn = container.querySelector("#video-stop");
    const timeElapsed = container.querySelector("#video-time-elapsed");

    // Action function to start simulated video
    const startVideo = () => {
      posterState.classList.add("hide");
      videoState.classList.remove("hide");
      video.play().catch(e => console.log("Video auto-play failed. User click required."));
    };

    const stopVideo = () => {
      video.pause();
      video.currentTime = 0;
      videoState.classList.add("hide");
      posterState.classList.remove("hide");
    };

    if (playBtn) playBtn.addEventListener("click", startVideo);
    if (watchNowBtn) watchNowBtn.addEventListener("click", startVideo);

    if (trailerBtn) {
      trailerBtn.addEventListener("click", () => {
        // Change source to trailer video or play current video with voice
        video.muted = false;
        if (toggleMuteBtn) toggleMuteBtn.textContent = "🔊";
        startVideo();
      });
    }

    if (stopBtn) stopBtn.addEventListener("click", stopVideo);

    if (togglePlayBtn) {
      togglePlayBtn.addEventListener("click", () => {
        if (video.paused) {
          video.play();
          togglePlayBtn.textContent = "❚❚";
        } else {
          video.pause();
          togglePlayBtn.textContent = "▶";
        }
      });
    }

    if (toggleMuteBtn) {
      toggleMuteBtn.addEventListener("click", () => {
        video.muted = !video.muted;
        toggleMuteBtn.textContent = video.muted ? "🔇" : "🔊";
      });
    }

    // Update time counter
    video.addEventListener("timeupdate", () => {
      const mins = Math.floor(video.currentTime / 60);
      const secs = Math.floor(video.currentTime % 60);
      timeElapsed.textContent = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    });

    // Auto-trigger if autoplay query parameter is set
    if (window.location.hash.includes("autoplay=true")) {
      startVideo();
    }

    // Watchlist trigger
    if (watchlistBtn) {
      watchlistBtn.addEventListener("click", () => {
        if (window.Vortex.state) {
          window.Vortex.state.toggleWatchlist(item.id);
          const active = window.Vortex.state.isInWatchlist(item.id);
          watchlistBtn.classList.toggle("active", active);
          watchlistBtn.querySelector(".btn-wl-icon").textContent = active ? "✓" : "+";
          watchlistBtn.title = active ? "Saved to Watchlist" : "Add to Watchlist";
          window.dispatchEvent(new CustomEvent("watchlistChanged", { detail: { id: item.id, active } }));
        }
      });
    }
  },

  renderSimilarContent(container, item, db) {
    const similarContainer = container.querySelector("#similar-carousel-container");
    if (!similarContainer) return;

    // Filter items with matching genres, excluding self
    const similar = db.filter(x => x.id !== item.id && x.genres.some(g => item.genres.includes(g)));
    const itemsToRender = similar.length > 0 ? similar : db.filter(x => x.id !== item.id);

    if (window.Vortex.CircularCarousel) {
      window.Vortex.CircularCarousel.render(itemsToRender, similarContainer);
    }
  }
};
