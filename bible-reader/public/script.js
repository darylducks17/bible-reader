//catch mistakes
"use strict";

// ---- Data ----
let pages = [];

// ---- State ----
let currentPageNumber = 1;
let isTurning = false;

// ---- Page Elements ----
const leftTextEl = document.querySelector(".page-left .text");
const rightTextEl = document.querySelector(".page-right .text");
const leftRunningHeadEl = document.querySelector(".page-left .running-head");
const leftPageNumberEl = document.querySelector(".page-left .page-number");
const rightRunningHeadEl = document.querySelector(".page-right .running-head");
const rightPageNumberEl = document.querySelector(".page-right .page-number");
const cornerNextEl = document.querySelector(".corner-next");
const cornerPrevEl = document.querySelector(".corner-prev");
const fadeEls = [rightTextEl, leftTextEl, rightPageNumberEl, leftPageNumberEl, leftRunningHeadEl, rightRunningHeadEl];
const narrowQuery = window.matchMedia("(max-width: 1023px)");

// ---- Functions ----
const goForward = () => {
    if (isTurning === true) {
        return;
    } 
    if (currentPageNumber < lastStartPage()) {
        currentPageNumber = currentPageNumber + pageStep();
        turnPage();
    }  
};

const goBack = () => {
    if (isTurning === true) {
        return;
    } 
    if (currentPageNumber > 1) {
        currentPageNumber = currentPageNumber - pageStep();
        turnPage();
    }
};

const buildPageText = (page) => {
    let headingsHTML = "";
    if (page.heading) {
        headingsHTML += `<h2>${page.heading}</h2>`;
    }
    let chapterHTML = "";
    if (page.chapter)  {
        chapterHTML += `<span class="chapter-number">${page.chapter}</span>`;
    }
    let versesHTML = "";
    
    for (const verse of page.verses) {
        let verseNumberHTML = `<sup>${verse.number}</sup>`;
        if (verse.number === 1) {
            verseNumberHTML = "";
        }
        versesHTML += ` ${verseNumberHTML}${verse.text}`;
    }
    return (`${headingsHTML} <p>${chapterHTML} ${versesHTML}</p>`);
};

const turnPage = () => {
    for (const el of fadeEls) {
        el.classList.add("fading");
    }
    isTurning = true;
    setTimeout(() => {
        showSpread(currentPageNumber);
        for (const el of fadeEls) {
            el.classList.remove("fading");
        }
        isTurning = false;
    }, 400); 
};

const showSpread = (pageNumber) => {
    //left page
    const left = pages[pageNumber - 1];
    const leftPageNumber = left.number;
    const leftRunningHead = left.runningHead;
    //right page
    const right = pages[pageNumber];
    //left page heading, text and footer
    leftRunningHeadEl.textContent = leftRunningHead;
    leftPageNumberEl.textContent = leftPageNumber;
    leftTextEl.innerHTML = buildPageText(left);
    cornerPrevEl.hidden = pageNumber === 1;
    //right page heading, text and footer
    if (right) {
        const rightPageNumber = right.number;
        const rightRunningHead = right.runningHead;
        rightRunningHeadEl.textContent = rightRunningHead;
        rightPageNumberEl.textContent = rightPageNumber;
        rightTextEl.innerHTML = buildPageText(right);
    }
    cornerNextEl.hidden  = (pageNumber >= lastStartPage());
};

const isNarrow = () => {
    return narrowQuery.matches; 
};

const lastStartPage = () => {
    if (isNarrow() === true) {
        return pages.length;
    }
    return pages.length - 1;
};

const pageStep = () => {
    if (isNarrow() === true) {
        return 1;
    }
    return 2;
};

const loadPages = async () => {
    const response = await fetch("luke-15.json");
    if (!response.ok) {
        throw new Error("Could not load the book");
    }
    const book = await response.json();
    return book;
};

// ---- Events ----
//reacting to a click
cornerNextEl.addEventListener("click", goForward);
cornerPrevEl.addEventListener("click", goBack);

//reacting to key presses
document.addEventListener("keydown", (event) => {
    //console.log(event.key);
    if (event.key === "ArrowRight") {
        goForward();
    } else if (event.key === "ArrowLeft") {
        goBack();
    }
});

//screen crossing breakpoint
narrowQuery.addEventListener("change", () => {
    if (pages.length === 0 ) {
        return;
    }
    if (isNarrow() === false && currentPageNumber % 2 === 0) {
        currentPageNumber = currentPageNumber - 1;
    }
    showSpread(currentPageNumber);
});

// ---- Start ----
// load the book, then show the first spread
const start = async () => {
    try {
        pages = await loadPages();
        showSpread(currentPageNumber);
    } catch (error) {
        leftTextEl.textContent = "Sorry, the book couldn't be loaded!";
        cornerNextEl.hidden = true;
        cornerPrevEl.hidden = true;
    }
};
start();