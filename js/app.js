// Vortex OTT - Main Application Entry (State, Router, Coordinator)
window.Vortex = window.Vortex || {};

// 1. Global State Management
window.Vortex.state = {
  watchlist: JSON.parse(localStorage.getItem("vortex_watchlist") || "[]"),
  user: JSON.parse(localStorage.getItem("vortex_user") || "null"),
  plan: localStorage.getItem("vortex_plan") || null,

  isInWatchlist(id) {
    return this.watchlist.includes(id);
  },

  toggleWatchlist(id) {
    const idx = this.watchlist.indexOf(id);
    if (idx > -1) {
      this.watchlist.splice(idx, 1);
    } else {
      this.watchlist.push(id);
    }
    localStorage.setItem("vortex_watchlist", JSON.stringify(this.watchlist));
    this.updateHeaderWatchlist();
  },

  getWatchlist() {
    return this.watchlist;
  },

  login(username) {
    this.user = { name: username, connectedAt: new Date().toISOString() };
    localStorage.setItem("vortex_user", JSON.stringify(this.user));
    this.updateHeaderProfile();
  },

  logout() {
    this.user = null;
    localStorage.removeItem("vortex_user");
    this.updateHeaderProfile();
    alert("Connection terminated. Returning to guest coordinate.");
    window.location.hash = "#/auth";
  },

  subscribe(planName) {
    this.plan = planName;
    localStorage.setItem("vortex_plan", planName);
    this.updateHeaderProfile();
  },

  // UI Syncer helpers
  updateHeaderWatchlist() {
    const badge = document.getElementById("nav-watchlist-count");
    if (badge) {
      badge.textContent = this.watchlist.length;
      badge.classList.toggle("hide", this.watchlist.length === 0);
    }
  },

  updateHeaderProfile() {
    const btn = document.getElementById("nav-profile-btn");
    if (!btn) return;

    if (this.user) {
      btn.classList.add("connected");
      btn.title = `Explorer: ${this.user.name} | Plan: ${this.plan || 'Free Orbit'}`;
      // Split name to initials
      const init = this.user.name.substring(0, 2).toUpperCase();
      btn.innerHTML = `<span class="profile-initials">${init}</span>`;
    } else {
      btn.classList.remove("connected");
      btn.title = "Connect Explorer Coordinate";
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      `;
    }
  }
};

// 2. Hash Router
window.Vortex.router = {
  routes: {},
  pageContainer: null,

  init() {
    this.pageContainer = document.getElementById("page-container");
    
    // Bind hash change listener
    window.addEventListener("hashchange", () => this.handleRoute());
    window.addEventListener("load", () => this.handleRoute());
  },

  handleRoute() {
    const hash = window.location.hash || "#/home";
    
    // Parse path and query
    // E.g. #/movies?genre=Action -> path = "movies", query = "genre=Action"
    let path = "home";
    let query = "";
    
    if (hash.startsWith("#/")) {
      const pathAndQuery = hash.substring(2);
      const qIdx = pathAndQuery.indexOf("?");
      if (qIdx > -1) {
        path = pathAndQuery.substring(0, qIdx);
        query = pathAndQuery.substring(qIdx + 1);
      } else {
        path = pathAndQuery;
      }
    }

    // Clean trailing slash
    if (path.endsWith("/")) {
      path = path.slice(0, -1);
    }

    // Route matching
    this.pageContainer.innerHTML = "";
    window.scrollTo({ top: 0, behavior: "instant" });

    // Update Header Active Nav Links
    this.updateActiveNav(path);

    // Detail Routing: #/detail/some-id
    if (path.startsWith("detail/")) {
      const id = path.substring(7);
      if (window.Vortex.pages.Detail) {
        this.pageContainer.appendChild(window.Vortex.pages.Detail.render(id));
      }
      return;
    }

    // Normal paths
    switch (path) {
      case "home":
      case "":
        if (window.Vortex.pages.Home) {
          this.pageContainer.appendChild(window.Vortex.pages.Home.render());
        }
        break;
      case "movies":
        if (window.Vortex.pages.Catalog) {
          this.pageContainer.appendChild(window.Vortex.pages.Catalog.render("movie"));
        }
        break;
      case "series":
        if (window.Vortex.pages.Catalog) {
          this.pageContainer.appendChild(window.Vortex.pages.Catalog.render("series"));
        }
        break;
      case "trending":
        if (window.Vortex.pages.Trending) {
          this.pageContainer.appendChild(window.Vortex.pages.Trending.render());
        }
        break;
      case "pricing":
        if (window.Vortex.pages.Pricing) {
          this.pageContainer.appendChild(window.Vortex.pages.Pricing.render());
        }
        break;
      case "watchlist":
        if (window.Vortex.pages.Watchlist) {
          this.pageContainer.appendChild(window.Vortex.pages.Watchlist.render());
        }
        break;
      case "auth":
        if (window.Vortex.pages.Auth) {
          this.pageContainer.appendChild(window.Vortex.pages.Auth.render());
        }
        break;
      default:
        // Redirect to home if path not found
        window.location.hash = "#/home";
        break;
    }
  },

  updateActiveNav(path) {
    const navItems = document.querySelectorAll(".nav-item");
    navItems.forEach(item => {
      const link = item.querySelector("a");
      if (!link) return;
      const targetHash = link.getAttribute("href");
      
      let targetPath = targetHash.replace("#/", "");
      if (targetPath.includes("?")) {
        targetPath = targetPath.substring(0, targetPath.indexOf("?"));
      }

      if (path === targetPath || (path === "" && targetPath === "home")) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  }
};

// 3. Page Shell Actions Bootloader
document.addEventListener("DOMContentLoaded", () => {
  // A. Initialize Canvas Background particles
  if (window.Vortex.ParticleBg) {
    window.Vortex.ParticleBg.init("bg-canvas");
  }

  // B. Initialize State elements in Header
  window.Vortex.state.updateHeaderWatchlist();
  window.Vortex.state.updateHeaderProfile();

  // C. Router launch
  window.Vortex.router.init();

  // D. Scroll Effect on Header
  window.addEventListener("scroll", () => {
    const header = document.querySelector("header");
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });

  // E. Profile click logic (toggle login/logout menu)
  const profileBtn = document.getElementById("nav-profile-btn");
  if (profileBtn) {
    profileBtn.addEventListener("click", () => {
      if (window.Vortex.state.user) {
        if (confirm("Disconnect currently connected explorer coordinate?")) {
          window.Vortex.state.logout();
        }
      } else {
        window.location.hash = "#/auth";
      }
    });
  }

  // F. Bind Header Search Box
  const searchInput = document.getElementById("header-search-input");
  if (searchInput) {
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        const query = searchInput.value.trim();
        if (query) {
          // Redirect to movies page with search query parameter
          window.location.hash = `#/movies?search=${encodeURIComponent(query)}`;
          searchInput.value = "";
          searchInput.blur();
        }
      }
    });
  }

  // G. Mobile Nav Drawer Toggle
  const mobileToggle = document.getElementById("mobile-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener("click", () => {
      const isVisible = navMenu.style.display === "flex";
      navMenu.style.display = isVisible ? "none" : "flex";
      if (!isVisible) {
        navMenu.style.flexDirection = "column";
        navMenu.style.position = "absolute";
        navMenu.style.top = "80px";
        navMenu.style.left = "0";
        navMenu.style.width = "100%";
        navMenu.style.background = "rgba(0,0,0,0.95)";
        navMenu.style.padding = "20px";
        navMenu.style.borderBottom = "1px solid rgba(255,10,52,0.2)";
        navMenu.style.alignItems = "center";
        navMenu.style.gap = "20px";
      }
    });
    
    // Close mobile menu on clicking links
    navMenu.addEventListener("click", (e) => {
      if (e.target.closest("a") && window.innerWidth <= 768) {
        navMenu.style.display = "none";
      }
    });
  }
});
