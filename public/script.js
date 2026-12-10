
// ========================================
// DOM ELEMENTS
// ========================================

const leftPage = document.getElementById("leftPage");
const rightPage = document.getElementById("rightPage");

const flipPage = document.getElementById("flipPage");
const flipFront = document.getElementById("flipFront");
const flipBack = document.getElementById("flipBack");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const pageCounter = document.getElementById("pageCounter");
const progressBar = document.getElementById("progressBar");

const fullscreenBtn =
    document.getElementById("fullscreenBtn");


// ========================================
// BOOK STATE
// ========================================

let currentPage = 0;
let isAnimating = false;

const totalPages = BOOK_PAGES.length;

const lastSpread = Math.max(
    0,
    Math.floor((totalPages - 1) / 2) * 2
);


// ========================================
// ESCAPE HTML
// ========================================

function escapeHTML(value) {

    const element = document.createElement("div");

    element.textContent = String(value ?? "");

    return element.innerHTML
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


// ========================================
// GENERATE PAGE CONTENT
// ========================================

function createPage(index) {

    // Return an empty page if no content exists.

    if (index < 0 || index >= totalPages) {

        return `
            <div class="page-content">
                <div class="page-body"></div>
            </div>
        `;
    }

    const page = BOOK_PAGES[index];

    const chapter = escapeHTML(page.chapter);
    const title = escapeHTML(page.title);
    const subtitle = escapeHTML(page.subtitle);
    const content = escapeHTML(page.content);

    const allowedLayouts = [
        "cover",
        "text",
        "mixed"
    ];

    const layout = allowedLayouts.includes(page.layout)
        ? page.layout
        : "mixed";

    let imageHTML = "";

    if (page.image) {

        const imageURL =
            IMAGE_PATH + encodeURIComponent(page.image);

        imageHTML = `
            <div class="image-frame">

                <img
                    class="page-image"
                    src="${escapeHTML(imageURL)}"
                    alt="${title}"
                    draggable="false"
                    onerror="
                        this.hidden = true;
                        this.nextElementSibling.hidden = false;
                    "
                >

                <div class="image-placeholder" hidden>
                    Add your image here
                </div>

            </div>
        `;
    }

    return `
        <div class="page-content layout-${layout}">

            <div class="page-body">

                <div class="chapter">
                    ${chapter}
                </div>

                <h1 class="page-title">
                    ${title}
                </h1>

                <div class="subtitle">
                    ${subtitle}
                </div>

                <div class="ornament">
                    &#10022;
                </div>

                ${imageHTML}

                <p class="page-text">
                    ${content}
                </p>

            </div>

            <div class="page-number">
                ${index + 1}
            </div>

        </div>
    `;
}


// ========================================
// DISPLAY CURRENT BOOK PAGES
// ========================================

function renderPages() {

    leftPage.innerHTML =
        createPage(currentPage);

    rightPage.innerHTML =
        createPage(currentPage + 1);

    updateControls();
}


// ========================================
// UPDATE NAVIGATION AND PAGE COUNTER
// ========================================

function updateControls() {

    prevBtn.disabled =
        isAnimating || currentPage === 0;

    nextBtn.disabled =
        isAnimating || currentPage >= lastSpread;

    if (totalPages === 0) {

        pageCounter.textContent = "No pages";

        progressBar.style.width = "0%";

        return;
    }

    const first = currentPage + 1;

    const last = Math.min(
        currentPage + 2,
        totalPages
    );

    pageCounter.textContent =
        `Pages ${first}–${last} of ${totalPages}`;

    const progress =
        (last / totalPages) * 100;

    progressBar.style.width =
        `${progress}%`;
}


// ========================================
// FINISH PAGE ANIMATION
// ========================================

function finishTurn(targetPage) {

    currentPage = targetPage;

    renderPages();

    flipPage.className = "flip-page";

    flipFront.innerHTML = "";
    flipBack.innerHTML = "";

    isAnimating = false;

    updateControls();
}


// ========================================
// NEXT PAGE
// ========================================

function nextPage() {

    if (
        isAnimating ||
        currentPage >= lastSpread
    ) {
        return;
    }

    isAnimating = true;

    updateControls();

    const targetPage = currentPage + 2;

    // Front of the turning page:
    // current right page.

    flipFront.innerHTML =
        createPage(currentPage + 1);

    // Back of the turning page:
    // next left page.

    flipBack.innerHTML =
        createPage(targetPage);

    // Reveal the next right page underneath.

    rightPage.innerHTML =
        createPage(targetPage + 1);

    // Wait for the animation to finish.

    flipPage.addEventListener(
        "animationend",
        () => finishTurn(targetPage),
        { once: true }
    );

    // Start forward animation.

    flipPage.className =
        "flip-page forward";
}


// ========================================
// PREVIOUS PAGE
// ========================================

function previousPage() {

    if (
        isAnimating ||
        currentPage === 0
    ) {
        return;
    }

    isAnimating = true;

    updateControls();

    const targetPage = currentPage - 2;

    // Front of the turning page:
    // current left page.

    flipFront.innerHTML =
        createPage(currentPage);

    // Back of the turning page:
    // previous right page.

    flipBack.innerHTML =
        createPage(targetPage + 1);

    // Reveal the previous left page underneath.

    leftPage.innerHTML =
        createPage(targetPage);

    // Wait for the animation to finish.

    flipPage.addEventListener(
        "animationend",
        () => finishTurn(targetPage),
        { once: true }
    );

    // Start backward animation.

    flipPage.className =
        "flip-page backward";
}


// ========================================
// FULLSCREEN MODE
// ========================================

async function toggleFullscreen() {

    try {

        if (!document.fullscreenElement) {

            await document.documentElement
                .requestFullscreen();

        } else {

            await document.exitFullscreen();

        }

    } catch (error) {

        console.error(
            "Fullscreen is unavailable:",
            error
        );

        alert(
            "Fullscreen is unavailable in this browser."
        );
    }
}


document.addEventListener(
    "fullscreenchange",
    () => {

        fullscreenBtn.textContent =
            document.fullscreenElement
                ? "⛶ Exit Full Screen"
                : "⛶ Full Screen";
    }
);


// ========================================
// BUTTON EVENT LISTENERS
// ========================================

// The book changes pages ONLY when
// one of these arrow buttons is activated.

nextBtn.addEventListener(
    "click",
    nextPage
);

prevBtn.addEventListener(
    "click",
    previousPage
);

fullscreenBtn.addEventListener(
    "click",
    toggleFullscreen
);


// ========================================
// INITIALIZE THE BOOK
// ========================================

renderPages();
