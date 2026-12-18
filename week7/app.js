
/* ==========================================
   CAMPUS PORTAL - MAIN JAVASCRIPT
========================================== */

/* Week 4 ES6 practice exercises used by the Campus Portal module. */
const double = (n) => n * 2;
const greet = (name) => `Hello, ${name}`;
const isLong = (text) => text.length > 20;

const items = [
    { name: "Coffee sachet", price: 8 },
    { name: "Biscuit", price: 12 },
    { name: "Softdrink", price: 25 },
    { name: "Candy", price: 2 }
];

const itemNames = items.map((item) => item.name);
const cheapItems = items.filter((item) => item.price < 20);
const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

const noticeExample = { id: 1, title: "Library hours", pinned: false };
const { title: exampleTitle } = noticeExample;
const pinnedNotice = { ...noticeExample, pinned: true };
void [double, greet, isLong, itemNames, cheapItems, totalPrice, exampleTitle, pinnedNotice];

document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       SPLASH SCREEN
    ========================================== */

    // Find the splash element in the page.
    const splash = document.getElementById("splash");

    if (splash) {
        // Start the splash fade and unlock page scrolling.
        const hideSplash = () => {
            splash.classList.add("is-leaving");
            document.body.classList.remove("splash-active");

            window.setTimeout(() => {
                splash.remove();
            }, 650);
        };

        // Keep the splash visible briefly, then start its fade.
        window.setTimeout(hideSplash, 2200);
    }

    /* ==========================================
       ELEMENTS
    ========================================== */

    // Store references to page elements used throughout the script.
    const noticeList = document.getElementById("noticeList");
    const noticeForm = document.getElementById("noticeForm");
    const noticeFormHeading = document.getElementById("noticeFormHeading");
    const noticeSubmitButton = document.getElementById("noticeSubmitButton");
    const cancelNoticeEditButton = document.getElementById("cancelNoticeEdit");
    const searchInput = document.getElementById("search");
    const categoryFilter = document.getElementById("announcementCategory");
    const homeAnnouncementPreview = document.getElementById("homeAnnouncementPreview");
    const authNavItem = document.getElementById("authNavItem");
    const navToggle = document.getElementById("navToggle");
    const mainNav = document.getElementById("mainNav");

    if (navToggle && mainNav) {
        navToggle.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("is-open");
            navToggle.classList.toggle("is-open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
            navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
        });

        mainNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                mainNav.classList.remove("is-open");
                navToggle.classList.remove("is-open");
                navToggle.setAttribute("aria-expanded", "false");
                navToggle.setAttribute("aria-label", "Open navigation");
            });
        });
    }

    const navigationLinks = Array.from(document.querySelectorAll(".navbar a[href^='#']")).filter(link =>
        link.getAttribute("href") !== "#login"
    );
    const navigationSections = navigationLinks.map(link =>
        document.querySelector(link.getAttribute("href"))
    ).filter(Boolean);

    if ("IntersectionObserver" in window && navigationSections.length > 0) {
        const sectionObserver = new IntersectionObserver(entries => {
            const visibleEntry = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

            if (!visibleEntry) return;

            navigationLinks.forEach(link => {
                const isActive = link.getAttribute("href") === `#${visibleEntry.target.id}`;
                if (isActive) {
                    link.setAttribute("aria-current", "page");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        }, { rootMargin: "-20% 0px -65%", threshold: [0.1, 0.25, 0.5] });

        navigationSections.forEach(section => sectionObserver.observe(section));
    }

    /* ==========================================
       CAMPUS HIGHLIGHTS CAROUSEL
    ========================================== */

    // Find the campus carousel container.
    const carousel = document.getElementById("campusCarousel");

    if (carousel && carousel.dataset.initialized !== "true") {
        // Collect all carousel slides and indicator buttons.
        const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
        const indicators = Array.from(carousel.querySelectorAll(".carousel-indicator"));

        if (slides.length > 0) {
            carousel.dataset.initialized = "true";

            const previousButton = carousel.querySelector(".carousel-previous");
            const nextButton = carousel.querySelector(".carousel-next");
            // Automatically change slides every five seconds.
            const slideInterval = 5000;
            let activeSlide = slides.findIndex(slide => slide.classList.contains("is-active"));
            let autoplayTimer = null;
            let isHovered = false;

            if (activeSlide < 0) {
                activeSlide = 0;
            }

            // Show one slide and update indicator states.
            function displaySlide(index) {
                activeSlide = (index + slides.length) % slides.length;

                slides.forEach((slide, slideIndex) => {
                    const isActive = slideIndex === activeSlide;

                    slide.classList.toggle("is-active", isActive);
                    slide.setAttribute("aria-hidden", String(!isActive));
                });

                indicators.forEach((indicator, indicatorIndex) => {
                    const isActive = indicatorIndex === activeSlide;

                    indicator.classList.toggle("is-active", isActive);
                    indicator.setAttribute("aria-pressed", String(isActive));
                });
            }

            // Cancel the existing autoplay timer.
            function clearAutoplay() {
                if (autoplayTimer !== null) {
                    window.clearTimeout(autoplayTimer);
                    autoplayTimer = null;
                }
            }

            // Schedule the next carousel slide change.
            function scheduleAutoplay() {
                clearAutoplay();

                if (slides.length < 2 || isHovered || document.hidden) {
                    return;
                }

                autoplayTimer = window.setTimeout(() => {
                    autoplayTimer = null;
                    displaySlide(activeSlide + 1);
                    scheduleAutoplay();
                }, slideInterval);
            }

            // Move to a selected slide and restart autoplay.
            function navigateToSlide(index) {
                displaySlide(index);
                scheduleAutoplay();
            }

            if (previousButton) {
                previousButton.addEventListener("click", () => {
                    navigateToSlide(activeSlide - 1);
                });
            }

            if (nextButton) {
                nextButton.addEventListener("click", () => {
                    navigateToSlide(activeSlide + 1);
                });
            }

            indicators.forEach((indicator, index) => {
                indicator.addEventListener("click", () => {
                    if (index < slides.length) {
                        navigateToSlide(index);
                    }
                });

                if (index >= slides.length) {
                    indicator.hidden = true;
                }
            });

            carousel.addEventListener("mouseenter", () => {
                isHovered = true;
                clearAutoplay();
            });

            carousel.addEventListener("mouseleave", () => {
                isHovered = false;
                scheduleAutoplay();
            });

            carousel.addEventListener("keydown", event => {
                if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    navigateToSlide(activeSlide - 1);
                } else if (event.key === "ArrowRight") {
                    event.preventDefault();
                    navigateToSlide(activeSlide + 1);
                }
            });

            document.addEventListener("visibilitychange", () => {
                if (document.hidden) {
                    clearAutoplay();
                } else {
                    scheduleAutoplay();
                }
            });

            displaySlide(activeSlide);
            scheduleAutoplay();
        }
    }

    /* ==========================================
       CAMPUS NOTICES API
    ========================================== */

    const noticesApiUrl = "http://localhost:3001/api/notices";
    let notices = [];
    let allNotices = [];
    let noticesLoading = false;
    let noticesLoadError = "";
    let editingNoticeId = null;
    let noticeRequestNumber = 0;
    let noticeSearchTimer;

    async function requestNoticesApi(url, options) {
        const requestOptions = options || {};
        const headers = { ...requestOptions.headers };

        if (requestOptions.body) {
            headers["Content-Type"] = "application/json";
        }

        const response = await fetch(url, { ...requestOptions, headers });
        const responseText = response.status === 204 ? "" : await response.text();
        let responseData = null;

        if (responseText) {
            try {
                responseData = JSON.parse(responseText);
            } catch (error) {
                throw new Error("The notices API returned an unreadable response.");
            }
        }

        if (!response.ok) {
            const message = responseData && typeof responseData.error === "string"
                ? responseData.error
                : `The notices API request failed (${response.status}).`;
            throw new Error(message);
        }

        return responseData;
    }

    function getNoticeDate(notice) {
        return notice.createdAt || notice.date || "";
    }

    function formatDate(dateValue) {
        const date = new Date(dateValue);

        if (!dateValue || Number.isNaN(date.getTime())) {
            return "Publication date not provided";
        }

        return date.toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    }

    function displayEmptyNoticeMessage(messageText, className) {
        if (!noticeList) return;

        const message = document.createElement("p");
        message.className = className || "empty-message";
        message.setAttribute("role", "status");
        message.textContent = messageText;
        noticeList.replaceChildren(message);
    }

    function startEditingNotice(notice) {
        const titleInput = document.getElementById("title");
        const messageInput = document.getElementById("message");
        const categoryInput = document.getElementById("noticeCategory");

        if (!noticeForm || !titleInput || !messageInput || !categoryInput) return;

        editingNoticeId = notice.id;
        titleInput.value = notice.title;
        messageInput.value = notice.message;
        categoryInput.value = notice.category || "general";

        if (noticeFormHeading) {
            noticeFormHeading.textContent = "Edit portal notice";
        }
        if (noticeSubmitButton) {
            noticeSubmitButton.textContent = "Save Notice";
        }
        if (cancelNoticeEditButton) {
            cancelNoticeEditButton.hidden = false;
        }

        noticeForm.scrollIntoView({ behavior: "smooth", block: "center" });
        titleInput.focus();
    }

    function resetNoticeForm() {
        if (!noticeForm) return;

        noticeForm.reset();
        editingNoticeId = null;

        if (noticeFormHeading) {
            noticeFormHeading.textContent = "Share a portal notice";
        }
        if (noticeSubmitButton) {
            noticeSubmitButton.textContent = "Post Notice";
        }
        if (cancelNoticeEditButton) {
            cancelNoticeEditButton.hidden = true;
        }
    }

    async function deleteNotice(notice) {
        if (!window.confirm(`Delete "${notice.title}" from this demonstration board?`)) {
            return;
        }

        try {
            await requestNoticesApi(`${noticesApiUrl}/${notice.id}`, { method: "DELETE" });

            if (editingNoticeId === notice.id) {
                resetNoticeForm();
            }

            if (searchInput) {
                searchInput.value = "";
            }
            if (categoryFilter) {
                categoryFilter.value = "all";
            }

            showToast("Notice deleted.");
            await loadNotices();
        } catch (error) {
            showToast(`Unable to delete notice: ${error.message}`);
        }
    }

    function displayNotices(noticeData) {
        if (!noticeList) return;
        noticeList.replaceChildren();

        noticeData.forEach((notice) => {
            const noticeBox = document.createElement("article");
            noticeBox.className = "image-box text-notice";

            const info = document.createElement("div");
            info.className = "notice-info";

            const category = document.createElement("span");
            category.className = "notice-category";
            category.textContent = notice.category || "general";

            const title = document.createElement("h3");
            title.textContent = notice.title;

            const message = document.createElement("p");
            message.textContent = notice.message;

            const date = document.createElement("small");
            date.className = "notice-date";
            date.textContent = formatDate(getNoticeDate(notice));

            const actions = document.createElement("div");
            actions.className = "notice-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "secondary-button";
            editButton.textContent = "Edit";
            editButton.setAttribute("aria-label", `Edit ${notice.title}`);
            editButton.addEventListener("click", () => startEditingNotice(notice));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-notice-button";
            deleteButton.textContent = "Delete";
            deleteButton.setAttribute("aria-label", `Delete ${notice.title}`);
            deleteButton.addEventListener("click", () => deleteNotice(notice));

            actions.append(editButton, deleteButton);
            info.append(category, title, message, date, actions);
            noticeBox.appendChild(info);
            noticeList.appendChild(noticeBox);
        });
    }

    function renderHomeAnnouncementPreview() {
        if (!homeAnnouncementPreview) return;

        homeAnnouncementPreview.replaceChildren();

        if (noticesLoadError) {
            const errorMessage = document.createElement("p");
            errorMessage.className = "empty-message";
            errorMessage.textContent = "Announcements are unavailable. Start the notices API to load them.";
            homeAnnouncementPreview.appendChild(errorMessage);
            return;
        }

        if (noticesLoading) {
            const loadingMessage = document.createElement("p");
            loadingMessage.className = "empty-message";
            loadingMessage.textContent = "Loading recent announcements...";
            homeAnnouncementPreview.appendChild(loadingMessage);
            return;
        }

        const latestNotices = [...allNotices]
            .sort((a, b) => new Date(getNoticeDate(b)) - new Date(getNoticeDate(a)))
            .slice(0, 3);

        if (latestNotices.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "empty-message";
            emptyMessage.textContent = "No announcements have been posted yet.";
            homeAnnouncementPreview.appendChild(emptyMessage);
            return;
        }

        latestNotices.forEach((notice) => {
            const item = document.createElement("article");
            item.className = "preview-card";
            const title = document.createElement("h4");
            title.textContent = notice.title;
            const summary = document.createElement("p");
            summary.textContent = notice.message;
            const date = document.createElement("small");
            date.textContent = formatDate(getNoticeDate(notice));
            item.append(title, summary, date);
            homeAnnouncementPreview.appendChild(item);
        });
    }

    function renderNotices() {
        if (!noticeList) return;

        if (noticesLoading) {
            displayEmptyNoticeMessage("Loading announcements...", "empty-message");
            renderHomeAnnouncementPreview();
            return;
        }

        if (noticesLoadError) {
            displayEmptyNoticeMessage(
                `Could not load announcements: ${noticesLoadError} Start the API with npm start from week7/notices-api.`,
                "error-message"
            );
            renderHomeAnnouncementPreview();
            return;
        }

        const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
        const selectedCategory = categoryFilter ? categoryFilter.value : "all";
        const filteredNotices = notices.filter((notice) => {
            const title = String(notice.title || "").toLowerCase();
            const message = String(notice.message || "").toLowerCase();

            return (selectedCategory === "all" ||
                (notice.category || "general") === selectedCategory) &&
                (title.includes(searchTerm) || message.includes(searchTerm));
        });

        if (filteredNotices.length === 0) {
            displayEmptyNoticeMessage(
                searchTerm || selectedCategory !== "all"
                    ? "No announcements match these filters."
                    : "No announcements yet. Use the form below to add one.",
                "empty-message"
            );
        } else {
            displayNotices(filteredNotices);
        }

        renderHomeAnnouncementPreview();
    }

    async function loadNotices() {
        const requestNumber = ++noticeRequestNumber;
        const searchTerm = searchInput ? searchInput.value.trim() : "";
        const searchQuery = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";

        noticesLoading = true;
        noticesLoadError = "";
        renderNotices();

        try {
            const responseData = await requestNoticesApi(`${noticesApiUrl}${searchQuery}`);

            if (requestNumber !== noticeRequestNumber) return;
            if (!Array.isArray(responseData)) {
                throw new Error("The notices API returned an unexpected response.");
            }

            notices = responseData;
            if (!searchTerm) {
                allNotices = responseData;
            }
            noticesLoading = false;
            renderNotices();
        } catch (error) {
            if (requestNumber !== noticeRequestNumber) return;

            notices = [];
            noticesLoading = false;
            noticesLoadError = error.message;
            renderNotices();
            showToast(`Unable to load announcements: ${error.message}`);
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            clearTimeout(noticeSearchTimer);
            noticeSearchTimer = window.setTimeout(loadNotices, 250);
        });
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", renderNotices);
    }

    if (cancelNoticeEditButton) {
        cancelNoticeEditButton.addEventListener("click", resetNoticeForm);
    }

    if (noticeForm) {
        noticeForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const titleInput = document.getElementById("title");
            const messageInput = document.getElementById("message");
            const categoryInput = document.getElementById("noticeCategory");
            const title = titleInput ? titleInput.value.trim() : "";
            const message = messageInput ? messageInput.value.trim() : "";

            if (!title || !message) {
                showToast("Enter both a title and a message.");
                return;
            }

            if (title.length > 100) {
                showToast("The title must not exceed 100 characters.");
                return;
            }

            const noticePayload = {
                title,
                message,
                category: categoryInput ? categoryInput.value : "general"
            };
            const isEditing = editingNoticeId !== null;

            if (noticeSubmitButton) {
                noticeSubmitButton.disabled = true;
            }

            try {
                await requestNoticesApi(
                    isEditing ? `${noticesApiUrl}/${editingNoticeId}` : noticesApiUrl,
                    {
                        method: isEditing ? "PUT" : "POST",
                        body: JSON.stringify(noticePayload)
                    }
                );

                resetNoticeForm();
                if (searchInput) {
                    searchInput.value = "";
                }
                if (categoryFilter) {
                    categoryFilter.value = "all";
                }

                showToast(isEditing ? "Notice updated." : "Notice posted.");
                await loadNotices();
            } catch (error) {
                showToast(`Unable to save notice: ${error.message}`);
            } finally {
                if (noticeSubmitButton) {
                    noticeSubmitButton.disabled = false;
                }
            }
        });
    }

    /* ==========================================
       DARK MODE BUTTON
    ========================================== */

    // Create the dark-mode toggle button with JavaScript.
    const themeButton = document.createElement("button");

    themeButton.id = "themeToggle";
    themeButton.type = "button";
    themeButton.className = "theme-toggle";
    themeButton.setAttribute("aria-label", "Switch to dark mode");
    themeButton.title = "Switch to dark mode";

    document.querySelector(".header").appendChild(themeButton);

    // Apply and save the selected theme.
    function applyTheme(theme) {

        const isDark = theme === "dark";

        document.body.classList.toggle("dark-mode", isDark);

        const nextThemeLabel = isDark ? "Switch to light mode" : "Switch to dark mode";
        themeButton.setAttribute("aria-label", nextThemeLabel);
        themeButton.setAttribute("aria-pressed", String(isDark));
        themeButton.title = nextThemeLabel;
        themeButton.innerHTML = isDark
            ? `<svg viewBox="0 0 24 24" aria-hidden="true">
                   <circle cx="12" cy="12" r="4"></circle>
                   <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>
               </svg>`
            : `<svg viewBox="0 0 24 24" aria-hidden="true">
                   <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z"></path>
               </svg>`;

        try {
            localStorage.setItem("campusTheme", theme);
        } catch (error) {
            console.warn("Unable to save theme preference:", error);
        }
    }

    let savedTheme = "light";

    try {
        savedTheme = localStorage.getItem("campusTheme") === "dark" ? "dark" : "light";
    } catch (error) {
        console.warn("Unable to read theme preference:", error);
    }

    applyTheme(savedTheme);

    themeButton.addEventListener("click", () => {

        const isDark = document.body.classList.contains("dark-mode");

        applyTheme(isDark ? "light" : "dark");

    });

    /* ==========================================
       LOGIN MODAL
    ========================================== */

    // Create the login and signup modal dynamically.
    const loginModal = document.createElement("div");

    loginModal.id = "loginModal";
    loginModal.className = "login-modal";

    loginModal.innerHTML = `
        <div class="login-card" role="dialog" aria-modal="true" aria-labelledby="loginTitle">

            <button type="button" class="close-login" aria-label="Close login">&times;</button>

            <div class="auth-view" id="loginView">
                <div class="login-icon">🎓</div>

                <h2 id="loginTitle">STNHS Campus Portal Login</h2>

                <p class="login-description">
                    Sign in to access your Campus Portal account.
                </p>

                <form id="loginForm">

                    <label for="loginUsername">Username or Email</label>

                    <input
                        type="text"
                        id="loginUsername"
                        placeholder="Enter username or email"
                        autocomplete="username"
                        required
                    >

                    <label for="loginPassword">Password</label>

                    <div class="password-wrapper">

                        <input
                            type="password"
                            id="loginPassword"
                            placeholder="Enter password"
                            autocomplete="current-password"
                            required
                        >

                        <button
                            type="button"
                            id="showPassword"
                            class="show-password"
                        >Show</button>

                    </div>

                    <p id="loginMessage" class="login-message" role="status"></p>

                    <button type="submit" class="login-submit">
                        Log In
                    </button>

                </form>

                <p class="auth-switch-copy">
                    New to the STNHS Campus Portal?
                    <button type="button" id="showSignup" class="auth-switch">Create an account</button>
                </p>

                <p class="demo-credentials">
                    Educational demonstration: use a fictional account and
                    never store real passwords or sensitive information.
                </p>
            </div>

            <div class="auth-view" id="signupView" hidden>
                <div class="login-icon">🎓</div>

                <h2 id="signupTitle">Create an account</h2>

                <p class="login-description">
                    Fill in your details to get started.
                </p>

                <form id="signupForm">

                    <label for="signupName">Full Name</label>
                    <input
                        type="text"
                        id="signupName"
                        placeholder="Enter your full name"
                        autocomplete="name"
                        maxlength="100"
                        required
                    >

                    <label for="signupUsername">Username</label>
                    <input
                        type="text"
                        id="signupUsername"
                        placeholder="Choose a username"
                        autocomplete="username"
                        maxlength="30"
                        required
                    >

                    <label for="signupEmail">Email Address</label>
                    <input
                        type="email"
                        id="signupEmail"
                        placeholder="Enter your email"
                        autocomplete="email"
                        required
                    >

                    <label for="signupPassword">Password</label>
                    <input
                        type="password"
                        id="signupPassword"
                        placeholder="Create a password"
                        autocomplete="new-password"
                        minlength="8"
                        required
                    >

                    <label for="signupConfirmPassword">Confirm Password</label>
                    <input
                        type="password"
                        id="signupConfirmPassword"
                        placeholder="Re-enter your password"
                        autocomplete="new-password"
                        minlength="8"
                        required
                    >

                    <p id="signupMessage" class="login-message" role="status"></p>

                    <button type="submit" class="login-submit">
                        Create Account
                    </button>

                </form>

                <p class="auth-switch-copy">
                    Already have an account?
                    <button type="button" id="backToLogin" class="auth-switch">Log in</button>
                </p>
                <p class="signup-notice">
                    Educational demo only. Do not use real passwords or sensitive information.
                </p>
            </div>
        </div>
    `;

    document.body.appendChild(loginModal);

    const loginView = document.getElementById("loginView");
    const signupView = document.getElementById("signupView");
    const loginDialog = loginModal.querySelector(".login-card");
    const signupForm = document.getElementById("signupForm");

    // Switch the modal to the login form.
    function showLoginView() {
        loginView.hidden = false;
        signupView.hidden = true;
        loginDialog.setAttribute("aria-labelledby", "loginTitle");
        document.getElementById("signupMessage").textContent = "";
    }

    // Switch the modal to the signup form.
    function showSignupView() {
        loginView.hidden = true;
        signupView.hidden = false;
        loginDialog.setAttribute("aria-labelledby", "signupTitle");
        document.getElementById("signupName").focus();
    }

    document.getElementById("showSignup").addEventListener("click", showSignupView);
    document.getElementById("backToLogin").addEventListener("click", showLoginView);

    function loadAccounts() {
        try {
            const savedAccounts = localStorage.getItem("campusAccounts");
            if (savedAccounts === null) return [];
            const parsed = JSON.parse(savedAccounts);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.warn("Unable to read registered accounts:", error);
            return [];
        }
    }

    function saveAccounts(accounts) {
        try {
            localStorage.setItem("campusAccounts", JSON.stringify(accounts));
            return true;
        } catch (error) {
            console.warn("Unable to save registered accounts:", error);
            return false;
        }
    }

    signupForm.addEventListener("submit", event => {
        event.preventDefault();

        const fullName = document.getElementById("signupName").value.trim();
        const username = document.getElementById("signupUsername").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value;
        const confirmPassword = document.getElementById("signupConfirmPassword").value;
        const signupMessage = document.getElementById("signupMessage");
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!fullName || !username || !email || !password || !confirmPassword) {
            signupMessage.textContent = "Please complete all required fields.";
            signupMessage.className = "login-message error";
            return;
        }

        if (!emailPattern.test(email)) {
            signupMessage.textContent = "Enter a valid email address.";
            signupMessage.className = "login-message error";
            return;
        }

        if (!/^[A-Za-z0-9._-]{3,30}$/.test(username)) {
            signupMessage.textContent = "Username must be 3–30 letters, numbers, dots, underscores, or hyphens.";
            signupMessage.className = "login-message error";
            return;
        }

        if (password.length < 8) {
            signupMessage.textContent = "Password must be at least 8 characters.";
            signupMessage.className = "login-message error";
            return;
        }

        if (password !== confirmPassword) {
            signupMessage.textContent = "Passwords do not match.";
            signupMessage.className = "login-message error";
            return;
        }

        const accounts = loadAccounts();
        const normalizedUsername = username.toLowerCase();
        const normalizedEmail = email.toLowerCase();

        if (accounts.some(account =>
            account.username.toLowerCase() === normalizedUsername
        )) {
            signupMessage.textContent = "That username is already registered.";
            signupMessage.className = "login-message error";
            return;
        }

        if (accounts.some(account =>
            account.email.toLowerCase() === normalizedEmail
        )) {
            signupMessage.textContent = "That email is already registered.";
            signupMessage.className = "login-message error";
            return;
        }

        accounts.push({
            id: Date.now(),
            fullName,
            username,
            email,
            password,
            createdAt: new Date().toISOString(),
            avatar: "🎓",
            role: "Student demonstration account"
        });

        if (!saveAccounts(accounts)) {
            signupMessage.textContent = "Unable to save the account in this browser.";
            signupMessage.className = "login-message error";
            return;
        }

        signupMessage.textContent = "Account created successfully. You can now log in.";
        signupMessage.className = "login-message success";
        showToast("Demonstration account created!");
        signupForm.reset();
        window.setTimeout(showLoginView, 700);
    });

    /* ==========================================
       OPEN LOGIN
    ========================================== */

    // Open the login modal and focus its first field.
    function openLogin() {

        showLoginView();
        loginModal.classList.add("active");

        document.getElementById("loginUsername").focus();

        document.getElementById("loginMessage").textContent = "";

    }

    /* ==========================================
       CLOSE LOGIN
    ========================================== */

    // Close the modal and reset both authentication forms.
    function closeLogin() {

        loginModal.classList.remove("active");

        document.getElementById("loginForm").reset();
        signupForm.reset();
        showLoginView();

        document.getElementById("loginMessage").textContent = "";

    }

    function loadSession() {
        try {
            const savedSession = sessionStorage.getItem("campusSession");
            return savedSession ? JSON.parse(savedSession) : null;
        } catch (error) {
            console.warn("Unable to read login session:", error);
            return null;
        }
    }

    const profileSection = document.getElementById("profile");
    const profileForm = document.getElementById("profileForm");
    const profileStatus = document.getElementById("profileStatus");
    const avatarOptions = ["🎓", "📚", "🌟", "🌿", "🙂"];

    function getCurrentAccount() {
        const session = loadSession();
        return session ? loadAccounts().find(account => account.id === session.id) || null : null;
    }

    function showProfileStatus(message, isError) {
        profileStatus.textContent = message;
        profileStatus.className = `form-status${isError ? " error" : " success"}`;
    }

    function populateProfile(account) {
        document.getElementById("profileAvatar").textContent = account.avatar || "🎓";
        document.getElementById("profileName").textContent = account.fullName;
        document.getElementById("profileUsername").textContent = account.username;
        document.getElementById("profileEmail").textContent = account.email;
        document.getElementById("profileRole").textContent =
            account.role || "Student demonstration account";
        const createdAt = account.createdAt ? new Date(account.createdAt) : null;
        document.getElementById("profileCreated").textContent =
            createdAt && !isNaN(createdAt.getTime())
                ? formatDate(createdAt.toISOString())
                : "Not available";
        document.getElementById("profileNameInput").value = account.fullName;
        document.getElementById("profileUsernameInput").value = account.username;
        document.getElementById("profileEmailInput").value = account.email;
        document.getElementById("profileAvatarInput").value =
            avatarOptions.includes(account.avatar) ? account.avatar : "🎓";
        profileStatus.textContent = "";
    }

    function closeMobileNavigation() {
        if (!navToggle || !mainNav) return;
        mainNav.classList.remove("is-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation");
    }

    function logout() {
        try {
            sessionStorage.removeItem("campusSession");
        } catch (error) {
            console.warn("Unable to clear login session:", error);
            showToast("Unable to log out of this browser session.");
            return;
        }

        updateSessionUI();
        closeMobileNavigation();
        showToast("You have logged out.");
    }

    function updateSessionUI() {
        if (!authNavItem) return;

        const account = getCurrentAccount();
        profileSection.hidden = !account;

        if (account) {
            populateProfile(account);
            authNavItem.innerHTML = `
                <div class="account-nav">
                    <button type="button" class="profile-menu-trigger" id="profileMenuTrigger" aria-expanded="false" aria-controls="profileMenu">
                        <span class="nav-avatar" id="navAvatar" aria-hidden="true"></span>
                        <span class="nav-user-name" id="navUserName"></span>
                        <span aria-hidden="true">▾</span>
                    </button>
                    <div class="profile-menu" id="profileMenu" hidden>
                        <a href="#profile">Profile</a>
                        <a href="#accountDetails">My Account</a>
                        <button type="button" id="logoutButton">Logout</button>
                    </div>
                </div>
            `;

            document.getElementById("navAvatar").textContent =
                avatarOptions.includes(account.avatar) ? account.avatar : "🎓";
            document.getElementById("navUserName").textContent = account.fullName;

            const menuTrigger = document.getElementById("profileMenuTrigger");
            const profileMenu = document.getElementById("profileMenu");
            menuTrigger.addEventListener("click", () => {
                const isOpen = menuTrigger.getAttribute("aria-expanded") === "true";
                menuTrigger.setAttribute("aria-expanded", String(!isOpen));
                profileMenu.hidden = isOpen;
            });
            profileMenu.querySelectorAll("a").forEach(link => {
                link.addEventListener("click", () => {
                    profileMenu.hidden = true;
                    menuTrigger.setAttribute("aria-expanded", "false");
                    closeMobileNavigation();
                });
            });
            document.getElementById("logoutButton").addEventListener("click", logout);
            document.getElementById("profileLogout").addEventListener("click", logout);
        } else {
            authNavItem.innerHTML = '<a href="#login" id="loginLink" class="nav-link login-link">LOG IN</a>';
            document.getElementById("loginLink").addEventListener("click", event => {
                event.preventDefault();
                openLogin();
            });
        }
    }

    updateSessionUI();

    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", event => {
            event.preventDefault();
            document.getElementById("contactFormStatus").textContent =
                "Your inquiry is valid, but this demonstration does not send or store it. Please submit it through a verified STNHS contact channel.";
        });
    }

    profileForm.addEventListener("submit", event => {
        event.preventDefault();
        const account = getCurrentAccount();
        if (!account) {
            updateSessionUI();
            return;
        }

        const fullName = document.getElementById("profileNameInput").value.trim();
        const username = document.getElementById("profileUsernameInput").value.trim();
        const email = document.getElementById("profileEmailInput").value.trim();
        const avatar = document.getElementById("profileAvatarInput").value;
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const usernamePattern = /^[A-Za-z0-9._-]{3,30}$/;

        if (!fullName || fullName.length > 100) {
            showProfileStatus("Enter a name between 1 and 100 characters.", true);
            return;
        }
        if (!usernamePattern.test(username)) {
            showProfileStatus("Username must be 3–30 letters, numbers, dots, underscores, or hyphens.", true);
            return;
        }
        if (!emailPattern.test(email)) {
            showProfileStatus("Enter a valid email address.", true);
            return;
        }
        if (!avatarOptions.includes(avatar)) {
            showProfileStatus("Choose one of the available avatars.", true);
            return;
        }

        const accounts = loadAccounts();
        const duplicate = accounts.some(item => item.id !== account.id && (
            item.username.toLowerCase() === username.toLowerCase() ||
            item.email.toLowerCase() === email.toLowerCase()
        ));
        if (duplicate) {
            showProfileStatus("That username or email is already in use.", true);
            return;
        }

        const accountIndex = accounts.findIndex(item => item.id === account.id);
        accounts[accountIndex] = { ...account, fullName, username, email, avatar };
        if (!saveAccounts(accounts)) {
            showProfileStatus("Unable to save profile changes in this browser.", true);
            return;
        }

        updateSessionUI();
        showProfileStatus("Your profile changes have been saved.", false);
        showToast("Profile updated.");
    });

    document.getElementById("cancelProfileEdit").addEventListener("click", () => {
        const account = getCurrentAccount();
        if (account) populateProfile(account);
    });

    document.querySelector(".close-login").addEventListener("click", closeLogin);

    loginModal.addEventListener("click", event => {

        if (event.target === loginModal) {
            closeLogin();
        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && loginModal.classList.contains("active")) {
            closeLogin();
        }

    });

    /* ==========================================
       PUBLIC API FETCH
    ========================================== */

    const postsContainer = document.getElementById("posts");
    const postStatus = document.getElementById("postStatus");
    const postSearch = document.getElementById("postSearch");
    let publicPosts = [];

    function renderPublicPosts(postItems) {
        if (!postsContainer) return;

        postsContainer.replaceChildren();

        if (postItems.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "empty-message";
            emptyMessage.textContent = "No matching posts found.";
            postsContainer.appendChild(emptyMessage);
            return;
        }

        postItems.slice(0, 10).forEach(post => {
            const card = document.createElement("article");
            card.className = "api-post";

            const title = document.createElement("h3");
            title.textContent = post.title;

            const body = document.createElement("p");
            body.textContent = post.body;

            card.append(title, body);
            postsContainer.appendChild(card);
        });
    }

    async function loadPublicPosts() {
        if (!postStatus) return;

        postStatus.textContent = "Loading...";

        try {
            const response = await fetch("https://jsonplaceholder.typicode.com/posts");

            if (!response.ok) {
                throw new Error(`Server answered ${response.status}`);
            }

            publicPosts = await response.json();
            postStatus.textContent = "";
            renderPublicPosts(publicPosts);
        } catch (error) {
            postStatus.textContent = "Sorry, the posts could not be loaded. Please try again.";
            console.error(error.message);
        }
    }

    if (postSearch) {
        postSearch.addEventListener("input", () => {
            const term = postSearch.value.trim().toLowerCase();
            const matches = publicPosts.filter(post =>
                post.title.toLowerCase().includes(term)
            );
            renderPublicPosts(matches);
        });
    }

    loadPublicPosts();

    /* ==========================================
       SHOW / HIDE PASSWORD
    ========================================== */

    // Get password controls used for show/hide behavior.
    const passwordInput = document.getElementById("loginPassword");
    const showPasswordButton = document.getElementById("showPassword");

    // Toggle whether the password text is visible.
    showPasswordButton.addEventListener("click", () => {

        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";

        showPasswordButton.textContent = isPassword ? "Hide" : "Show";

    });

    /* ==========================================
       DEMONSTRATION ACCOUNT LOGIN
    ========================================== */

    // Validate credentials against browser-stored demonstration accounts.
    const loginForm = document.getElementById("loginForm");

    loginForm.addEventListener("submit", event => {

        event.preventDefault();

        const username = document.getElementById("loginUsername").value.trim();
        const password = passwordInput.value;
        const loginMessage = document.getElementById("loginMessage");
        const normalizedIdentity = username.toLowerCase();
        const accounts = loadAccounts();
        const account = accounts.find((item) =>
            (item.username.toLowerCase() === normalizedIdentity ||
             item.email.toLowerCase() === normalizedIdentity) &&
            item.password === password
        );

        if (!account) {
            loginMessage.textContent = "Incorrect username, email, or password.";
            loginMessage.className = "login-message error";
            return;
        }

        loginMessage.textContent = "Login successful!";
        loginMessage.className = "login-message success";

        try {
            sessionStorage.setItem("campusSession", JSON.stringify({
                id: account.id
            }));
        } catch (error) {
            console.warn("Unable to save login session:", error);
            loginMessage.textContent = "Unable to start this browser session.";
            loginMessage.className = "login-message error";
            return;
        }

        setTimeout(() => {
            closeLogin();
            updateSessionUI();
            showToast(`Welcome, ${account.fullName}!`);
        }, 500);

    });

    /* ==========================================
       TOAST MESSAGE
    ========================================== */

    // Create a temporary status notification.
    const toast = document.createElement("div");

    toast.id = "campusToast";
    toast.className = "campus-toast";
    toast.setAttribute("role", "status");

    document.body.appendChild(toast);

    let toastTimer;

    // Display a toast message and hide it after three seconds.
    function showToast(message) {

        toast.textContent = message;

        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);

    }

    /* ==========================================
       INITIAL DISPLAY
    ========================================== */

    loadNotices();

});
