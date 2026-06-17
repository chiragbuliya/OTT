// Vortex OTT - Auth (Login/Signup) Page Renderer
window.Vortex = window.Vortex || {};
window.Vortex.pages = window.Vortex.pages || {};

window.Vortex.pages.Auth = {
  isLoginMode: true,

  render() {
    const container = document.createElement("div");
    container.className = "page-content auth-page fade-in";

    container.innerHTML = `
      <div class="auth-ambient-glow"></div>
      
      <!-- Big circular frame holding the form -->
      <div class="auth-portal-wrapper">
        <div class="auth-portal-ring ring-1"></div>
        <div class="auth-portal-ring ring-2"></div>
        <div class="auth-portal-ring ring-3"></div>
        
        <div class="auth-card-circle">
          <div class="auth-card-inner" id="auth-form-container">
            <!-- Form will be dynamically rendered depending on Mode -->
          </div>
        </div>
      </div>
    `;

    setTimeout(() => {
      this.renderForm(container);
    }, 0);

    return container;
  },

  renderForm(container) {
    const formContainer = container.querySelector("#auth-form-container");
    if (!formContainer) return;

    if (this.isLoginMode) {
      formContainer.innerHTML = `
        <h2 class="auth-title">VORTEX ACCESS</h2>
        <p class="auth-subtitle">Login to coordinate your screen orbits</p>
        
        <form class="auth-form" id="login-form">
          <div class="auth-field">
            <input type="email" id="auth-email" required placeholder=" ">
            <label for="auth-email">COMM-ID (Email)</label>
            <span class="field-glow"></span>
          </div>
          
          <div class="auth-field">
            <input type="password" id="auth-password" required placeholder=" ">
            <label for="auth-password">SECURE-KEY (Password)</label>
            <span class="field-glow"></span>
          </div>

          <div class="auth-meta-row">
            <label class="checkbox-label">
              <input type="checkbox" id="auth-remember">
              <span class="checkbox-custom"></span>
              Keep Logged In
            </label>
            <a href="#/auth" class="auth-link forgot-pwd">Recover Key</a>
          </div>

          <button type="submit" class="vortex-btn btn-primary auth-submit-btn">Initiate Connection</button>
        </form>

        <p class="auth-switch-prompt">
          New explorer? 
          <span class="auth-toggle-link" id="switch-to-signup">Form New Node (Signup)</span>
        </p>
      `;
    } else {
      formContainer.innerHTML = `
        <h2 class="auth-title">NEW COORDINATE</h2>
        <p class="auth-subtitle">Form a new explorer node</p>
        
        <form class="auth-form" id="signup-form">
          <div class="auth-field">
            <input type="text" id="auth-name" required placeholder=" ">
            <label for="auth-name">PILOT NAME (Username)</label>
            <span class="field-glow"></span>
          </div>
          
          <div class="auth-field">
            <input type="email" id="auth-email" required placeholder=" ">
            <label for="auth-email">COMM-ID (Email)</label>
            <span class="field-glow"></span>
          </div>
          
          <div class="auth-field">
            <input type="password" id="auth-password" required placeholder=" ">
            <label for="auth-password">SECURE-KEY (Password)</label>
            <span class="field-glow"></span>
          </div>

          <div class="auth-meta-row">
            <label class="checkbox-label">
              <input type="checkbox" required id="auth-agree">
              <span class="checkbox-custom"></span>
              Agree to Dimensional Terms
            </label>
          </div>

          <button type="submit" class="vortex-btn btn-primary auth-submit-btn">Construct Coordinate</button>
        </form>

        <p class="auth-switch-prompt">
          Already registered? 
          <span class="auth-toggle-link" id="switch-to-login">Connect Existing Node</span>
        </p>
      `;
    }

    this.bindEvents(container);
  },

  bindEvents(container) {
    const switchLink = container.querySelector(".auth-toggle-link");
    if (switchLink) {
      switchLink.addEventListener("click", () => {
        this.isLoginMode = !this.isLoginMode;
        
        // Add a flip/scale transition class to container
        const card = container.querySelector(".auth-card-circle");
        card.classList.add("flipping");
        
        setTimeout(() => {
          this.renderForm(container);
          card.classList.remove("flipping");
        }, 300);
      });
    }

    const form = container.querySelector("form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const email = container.querySelector("#auth-email").value;
        const nameInput = container.querySelector("#auth-name");
        const name = nameInput ? nameInput.value : email.split("@")[0];

        // Alert pilot connected
        alert(`Authentication Successful. Explorer Node: ${name.toUpperCase()} is now connected.`);
        
        if (window.Vortex.state) {
          window.Vortex.state.login(name);
          window.location.hash = "#/home";
        }
      });
    }

    // Forgot password trigger
    const forgotPwd = container.querySelector(".forgot-pwd");
    if (forgotPwd) {
      forgotPwd.addEventListener("click", (e) => {
        e.preventDefault();
        alert("Verification code dispatched to your communications terminal. Check your comms.");
      });
    }
  }
};
