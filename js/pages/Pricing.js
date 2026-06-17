// Vortex OTT - Pricing / Subscription Page Renderer
window.Vortex = window.Vortex || {};
window.Vortex.pages = window.Vortex.pages || {};

window.Vortex.pages.Pricing = {
  isAnnual: false,

  render() {
    const container = document.createElement("div");
    container.className = "page-content pricing-page fade-in";

    // Setup basic content
    container.innerHTML = `
      <section class="pricing-header-section">
        <div class="pricing-ambient-glow"></div>
        <h1 class="pricing-title">Dimensional Access</h1>
        <p class="pricing-desc">Configure your orbit. Select a plan to unlock unrestricted resolution, premium spatial sound, and multi-screen access.</p>
        
        <!-- Toggle Switch -->
        <div class="billing-toggle-container">
          <span class="toggle-label ${!this.isAnnual ? 'active' : ''}">Monthly Cycle</span>
          <button class="billing-toggle-btn" id="billing-toggle">
            <span class="toggle-circle ${this.isAnnual ? 'annual-pos' : ''}"></span>
          </button>
          <span class="toggle-label ${this.isAnnual ? 'active' : ''}">
            Annual Cycle
            <span class="discount-badge">Save 20%</span>
          </span>
        </div>
      </section>

      <section class="section-container pricing-cards-container" id="pricing-plans-grid">
        <!-- Plans will be populated here -->
      </section>

      <!-- FAQ Section -->
      <section class="section-container faq-section">
        <h2 class="section-title">Common Coordinates (FAQ)</h2>
        <div class="faq-grid">
          <div class="faq-item">
            <h3>Can I change my orbital tier at any time?</h3>
            <p>Absolutely. You can elevate or descend your membership tier instantly from your profile settings. Billing adjusts on the next cycle.</p>
          </div>
          <div class="faq-item">
            <h3>Does Vortex support offline playback?</h3>
            <p>Yes. Star System and Supernova tiers support local downloads in encrypted formats via our native applications for mobile and tablet.</p>
          </div>
          <div class="faq-item">
            <h3>Is there a cancellation fee?</h3>
            <p>No. You can cancel your cycle at any point. Your access remains active until the end of your currently paid billing period.</p>
          </div>
          <div class="faq-item">
            <h3>What devices are supported?</h3>
            <p>Any modern browser on desktop, mobile, tablet, and smart TVs with Chrome, Edge, Safari, or Firefox capabilities.</p>
          </div>
        </div>
      </section>
    `;

    setTimeout(() => {
      this.renderPlans(container);
      this.bindEvents(container);
    }, 0);

    return container;
  },

  renderPlans(container) {
    const plansGrid = container.querySelector("#pricing-plans-grid");
    if (!plansGrid) return;

    const plans = [
      {
        name: "Basic Orbit",
        desc: "Ideal for individual screen explorers seeking direct core access.",
        priceMonthly: 8.99,
        priceAnnual: 86.30, // 20% discount on 8.99 * 12
        features: ["1 Active Screen", "Standard 1080p Resolution", "Standard Dynamic Sound", "Ad-supported experience"],
        highlight: false,
        icon: "🪐"
      },
      {
        name: "Star System",
        desc: "The standard cluster. Highly recommended for multi-device households.",
        priceMonthly: 14.99,
        priceAnnual: 143.90, // 20% discount
        features: ["2 Concurrent Screens", "Ultra 4K Resolution", "Spatial Surround Audio", "Offline Downloads (Mobile)", "Completely Ad-Free"],
        highlight: true,
        icon: "🌟"
      },
      {
        name: "Supernova",
        desc: "Unrestricted cosmic exploration with maximum fidelity.",
        priceMonthly: 21.99,
        priceAnnual: 211.10, // 20% discount
        features: ["4 Concurrent Screens", "Vortex HDR 8K Master Resolution", "Dolby Atmos Spatial Dome", "Unlimited Offline Downloads", "VIP First access to Vortex Exclusives"],
        highlight: false,
        icon: "☄️"
      }
    ];

    plansGrid.innerHTML = plans.map(p => {
      const price = this.isAnnual ? p.priceAnnual : p.priceMonthly;
      const billingCycle = this.isAnnual ? "/year" : "/month";
      
      return `
        <div class="pricing-card ${p.highlight ? 'highlighted-plan' : ''}">
          ${p.highlight ? '<div class="card-glow-badge">RECOMMENDED</div>' : ''}
          <div class="pricing-card-ring"></div>
          
          <div class="plan-header">
            <span class="plan-icon-circle">${p.icon}</span>
            <h3>${p.name}</h3>
            <p class="plan-desc">${p.desc}</p>
          </div>

          <div class="plan-price">
            <span class="price-val">$${price.toFixed(2)}</span>
            <span class="price-cycle">${billingCycle}</span>
          </div>

          <button class="vortex-btn ${p.highlight ? 'btn-primary' : 'btn-secondary'} select-plan-btn" data-plan="${p.name}">
            Initiate Orbit
          </button>

          <ul class="plan-features-list">
            ${p.features.map(f => `
              <li>
                <span class="feature-bullet-circle">✓</span>
                <span>${f}</span>
              </li>
            `).join("")}
          </ul>
        </div>
      `;
    }).join("");

    // Bind plan selection triggers
    plansGrid.querySelectorAll(".select-plan-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const planName = e.currentTarget.dataset.plan;
        alert(`Initializing subscription for plan: ${planName} (${this.isAnnual ? 'Annual' : 'Monthly'} cycle). Transferring to terminal gateway...`);
        if (window.Vortex.state) {
          window.Vortex.state.subscribe(planName);
          window.location.hash = "#/home";
        }
      });
    });
  },

  bindEvents(container) {
    const toggle = container.querySelector("#billing-toggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        this.isAnnual = !this.isAnnual;
        
        // Update class list for animation toggle
        const toggleCircle = toggle.querySelector(".toggle-circle");
        const labels = container.querySelectorAll(".toggle-label");
        
        toggleCircle.classList.toggle("annual-pos", this.isAnnual);
        labels[0].classList.toggle("active", !this.isAnnual);
        labels[1].classList.toggle("active", this.isAnnual);
        
        // Rerender plan cards
        this.renderPlans(container);
      });
    }
  }
};
