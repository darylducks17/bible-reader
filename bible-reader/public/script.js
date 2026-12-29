//catch mistakes
"use strict";

//connecting script file
console.log("Bible reader script loaded");

//variables
const book = "Luke";
let chapter = 15;
let currentPageNumber = 1;

console.log(`${book} ${chapter}, page ${currentPageNumber}`);

//finding things on the page
const leftRunningHead = document.querySelector(".page-left .running-head");
console.log(leftRunningHead.textContent);

//reacting to a click
const rightPage = document.querySelector(".page-right");
rightPage.addEventListener("click", () => {
    console.log("forward");
    currentPageNumber = currentPageNumber + 2;
    
    console.log(`page ${currentPageNumber}`);
});
const leftPage = document.querySelector(".page-left");
leftPage.addEventListener("click", () => {
    console.log("back");
    if (currentPageNumber > 1) {
        currentPageNumber = currentPageNumber - 2;
    }
    console.log(`page ${currentPageNumber}`);
});

