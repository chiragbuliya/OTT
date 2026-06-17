// Vortex OTT - Trending Page Renderer
window.Vortex = window.Vortex || {};
window.Vortex.pages = window.Vortex.pages || {};

window.Vortex.pages.Trending = {
  render() {
    const container = document.createElement("div");
    container.className = "page-content trending-page fade-in";

    const db = window.Vortex.data || [];
    // Sort by rating to establish a global rank
    const trendingItems = db.filter(item => item.isTrending || parseFloat(item.rating) > 8.8)
                            .sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));

    // Page title layout
    container.innerHTML = `
      <section class="trending-header-section">
        <div class="trending-ambient-glow"></div>
        <h1 class="trending-title">Trending Orbits</h1>
        <p class="trending-desc">The most frequented gravitational hubs on the Vortex platform, calibrated in real-time.</p>
      </section>

      <section class="section-container">
        <!-- Top 3 Featured Podiums -->
        <div class="podiums-container">
          ${trendingItems.slice(0, 3).map((item, index) => `
            <div class="podium-card podium-${index + 1}" data-id="${item.id}">
              <div class="podium-rank-badge">${index + 1}</div>
              <div class="podium-circle-frame">
                <!-- Rotating neon rings -->
                <div class="card-ring ring-outer"></div>
                <div class="card-ring ring-middle"></div>
                <img src="${item.posterUrl}" alt="${item.title}" onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80'">
                <div class="podium-play-overlay">
                  <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                </div>
              </div>
              <div class="podium-info">
                <h3>${item.title}</h3>
                <p>${item.year} &bull; Rating: <span>⭐ ${item.rating}</span></p>
                <span class="podium-type-badge">${item.type === 'movie' ? 'MOVIE' : 'SERIES'}</span>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <section class="section-container">
        <h2 class="section-title">Global Velocity Stream</h2>
        <!-- Remaining trending grid with numbers -->
        <div class="trending-list-grid">
          ${trendingItems.slice(3).map((item, index) => `
            <div class="trending-list-row" data-id="${item.id}">
              <div class="trending-row-number">${index + 4}</div>
              <div class="trending-row-thumbnail-circle">
                <img src="${item.posterUrl}" alt="${item.title}" onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80'">
              </div>
              <div class="trending-row-details">
                <h3>${item.title}</h3>
                <p class="genres-row">${item.genres.join(", ")}</p>
                <p class="meta-row">${item.year} &bull; ${item.duration} &bull; ⭐ ${item.rating}</p>
              </div>
              <div class="trending-row-actions">
                <button class="circle-action-btn row-play-btn" title="Watch Now">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                </button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>
    `;

    // Bind event handlers
    setTimeout(() => {
      // Podium clicks
      container.querySelectorAll(".podium-card").forEach(card => {
        card.addEventListener("click", (e) => {
          const id = e.currentTarget.dataset.id;
          window.location.hash = `#/detail/${id}`;
        });
      });

      // Row clicks
      container.querySelectorAll(".trending-list-row").forEach(row => {
        row.addEventListener("click", (e) => {
          const id = e.currentTarget.dataset.id;
          window.location.hash = `#/detail/${id}`;
        });
        
        // Play btn inside row
        const playBtn = row.querySelector(".row-play-btn");
        if (playBtn) {
          playBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = row.dataset.id;
            window.location.hash = `#/detail/${id}?autoplay=true`;
          });
        }
      });
    }, 0);

    return container;
  }
};
