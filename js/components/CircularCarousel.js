// Vortex OTT - Circle Carousel Component
window.Vortex = window.Vortex || {};

window.Vortex.CircularCarousel = {
  /**
   * Renders a circular carousel list inside a container.
   * @param {Array} items - List of movie/show data objects.
   * @param {HTMLElement|string} container - Target container or its ID.
   */
  render(items, container) {
    const parent = typeof container === "string" ? document.getElementById(container) : container;
    if (!parent) return;

    parent.innerHTML = "";
    
    if (!items || items.length === 0) {
      parent.innerHTML = `<div class="carousel-empty">No content available</div>`;
      return;
    }

    // Carousel Outer Wrapper
    const wrapper = document.createElement("div");
    wrapper.className = "circle-carousel-wrapper";

    // Track
    const track = document.createElement("div");
    track.className = "circle-carousel-track";

    // Build Cards
    items.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "circle-card";
      card.dataset.id = item.id;

      // Check if in Watchlist
      const isInWatchlist = window.Vortex.state ? window.Vortex.state.isInWatchlist(item.id) : false;
      const watchlistIcon = isInWatchlist ? "✓" : "+";
      const watchlistText = isInWatchlist ? "In Watchlist" : "Add to Watchlist";

      card.innerHTML = `
        <div class="circle-card-poster-container">
          <!-- Animated rotating outer rings -->
          <div class="card-ring ring-outer"></div>
          <div class="card-ring ring-middle"></div>
          <div class="card-ring ring-inner"></div>
          
          <img src="${item.posterUrl}" alt="${item.title}" class="circle-card-img" onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80'">
          
          <!-- Rating Circle -->
          <div class="circle-rating-badge">
            <span>${item.rating}</span>
          </div>

          <!-- Quick Actions Panel (Glow on hover) -->
          <div class="circle-card-actions">
            <button class="circle-action-btn play-btn" title="Watch Now" data-id="${item.id}">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </button>
            <button class="circle-action-btn watchlist-btn ${isInWatchlist ? 'active' : ''}" title="${watchlistText}" data-id="${item.id}">
              <span>${watchlistIcon}</span>
            </button>
          </div>

          <!-- Progress Ring if continue watching -->
          ${item.continueProgress ? `
            <svg class="progress-ring" width="100%" height="100%" viewBox="0 0 120 120">
              <circle class="progress-ring-bg" cx="60" cy="60" r="54" stroke-width="4" fill="transparent"/>
              <circle class="progress-ring-fill" cx="60" cy="60" r="54" stroke-width="4" fill="transparent" 
                stroke-dasharray="339.29" stroke-dashoffset="${339.29 - (339.29 * item.continueProgress) / 100}"/>
            </svg>
            <span class="progress-percentage-label">${item.continueProgress}%</span>
          ` : ""}
        </div>
        <div class="circle-card-info">
          <h3 class="circle-card-title">${item.title}</h3>
          <p class="circle-card-meta">${item.year} &bull; ${item.genres[0]} &bull; ${item.type === 'movie' ? 'Movie' : 'Series'}</p>
        </div>
      `;

      // Set up click handlers
      const poster = card.querySelector(".circle-card-poster-container");
      const title = card.querySelector(".circle-card-title");
      
      // Navigate to details on poster or title click (except button clicks)
      const toDetail = (e) => {
        if (e.target.closest(".circle-action-btn")) return;
        window.location.hash = `#/detail/${item.id}`;
      };

      poster.addEventListener("click", toDetail);
      title.addEventListener("click", toDetail);

      // Play Button Action
      card.querySelector(".play-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        window.location.hash = `#/detail/${item.id}?autoplay=true`;
      });

      // Watchlist Button Action
      card.querySelector(".watchlist-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        const btn = e.currentTarget;
        if (window.Vortex.state) {
          window.Vortex.state.toggleWatchlist(item.id);
          const active = window.Vortex.state.isInWatchlist(item.id);
          btn.classList.toggle("active", active);
          btn.querySelector("span").textContent = active ? "✓" : "+";
          btn.title = active ? "In Watchlist" : "Add to Watchlist";
          
          // Dispatch global event to update watchlist icons elsewhere
          window.dispatchEvent(new CustomEvent("watchlistChanged", { detail: { id: item.id, active } }));
        }
      });

      track.appendChild(card);
    });

    // Arrow Controls
    const btnLeft = document.createElement("button");
    btnLeft.className = "carousel-arrow arrow-left";
    btnLeft.innerHTML = `
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    `;

    const btnRight = document.createElement("button");
    btnRight.className = "carousel-arrow arrow-right";
    btnRight.innerHTML = `
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    `;

    // Slide events
    let scrollAmount = 0;
    const scrollStep = 280; // card width + margin

    btnRight.addEventListener("click", () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (scrollAmount < maxScroll) {
        scrollAmount = Math.min(scrollAmount + scrollStep, maxScroll);
        track.scrollTo({ left: scrollAmount, behavior: "smooth" });
      } else {
        // Wrap around
        scrollAmount = 0;
        track.scrollTo({ left: scrollAmount, behavior: "smooth" });
      }
    });

    btnLeft.addEventListener("click", () => {
      if (scrollAmount > 0) {
        scrollAmount = Math.max(scrollAmount - scrollStep, 0);
        track.scrollTo({ left: scrollAmount, behavior: "smooth" });
      } else {
        // Go to end
        scrollAmount = track.scrollWidth - track.clientWidth;
        track.scrollTo({ left: scrollAmount, behavior: "smooth" });
      }
    });

    // Mouse drag scrolling support
    let isDown = false;
    let startX;
    let scrollLeft;

    track.addEventListener("mousedown", (e) => {
      isDown = true;
      track.classList.add("dragging");
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });

    track.addEventListener("mouseleave", () => {
      isDown = false;
      track.classList.remove("dragging");
    });

    track.addEventListener("mouseup", () => {
      isDown = false;
      track.classList.remove("dragging");
      scrollAmount = track.scrollLeft; // Sync scrollAmount
    });

    track.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.5; // Scroll speed
      track.scrollLeft = scrollLeft - walk;
    });

    wrapper.appendChild(btnLeft);
    wrapper.appendChild(track);
    wrapper.appendChild(btnRight);
    parent.appendChild(wrapper);
  }
};
