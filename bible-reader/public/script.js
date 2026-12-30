//catch mistakes
"use strict";

//connecting script file
//console.log("Bible reader script loaded");

//variables
//const book = "Luke";
//let chapter = 15;
let currentPageNumber = 1;

//console.log(`${book} ${chapter}, page ${currentPageNumber}`);

//finding things on the page
const leftRunningHeadEl = document.querySelector(".page-left .running-head");
const leftPageNumberEl = document.querySelector(".page-left .page-number");
const rightRunningHeadEl = document.querySelector(".page-right .running-head");
const rightPageNumberEl = document.querySelector(".page-right .page-number");

//reacting to a click
const rightPage = document.querySelector(".page-right");
rightPage.addEventListener("click", () => {
    console.log("forward");
    if (currentPageNumber < pages.length - 1) {
        currentPageNumber = currentPageNumber + 2;
    }    
    console.log(`page ${currentPageNumber}`);
    showSpread(currentPageNumber);
});

const leftPage = document.querySelector(".page-left");
leftPage.addEventListener("click", () => {
    console.log("back");
    if (currentPageNumber > 1) {
        currentPageNumber = currentPageNumber - 2;
    }
    console.log(`page ${currentPageNumber}`);
    showSpread(currentPageNumber);
});

//arrays (lists)
/*const stories = ["the lost sheep", "the lost coin", "the lost son"];
console.log(stories[0]);
console.log(stories[1]);
console.log(stories[2]);
console.log(stories.length);

//objects (things with named parts)
const page = {
    number: 1, 
    runningHead: "Luke 15:1-7"
};
//console.log(page.runningHead);
*/

//array of objects (book as data)
const pages = [
    {number: 1, runningHead: "Luke 15:1-7"}, 
    {number: 2, runningHead: "Luke 15:8-10"},
    {number: 3, runningHead: "Luke 15:11-16"},
    {number: 4, runningHead: "Luke 15:17-21"},
    {number: 5, runningHead: "Luke 15:22-27"},
    {number: 6, runningHead: "Luke 15:28-32"}
];
//console.log(pages.length);
//console.log(pages[0].runningHead); 

//functions (reusable steps)
const showSpread = (pageNumber) => {
    //left page
    const left = pages[pageNumber - 1];
    const leftPageNumber = left.number;
    const leftRunningHead = left.runningHead;
    //right page
    const right = pages[pageNumber];
    const rightPageNumber = right.number;
    const rightRunningHead = right.runningHead;
    //left page heading and footer
    leftRunningHeadEl.textContent = leftRunningHead;
    leftPageNumberEl.textContent = leftPageNumber;
    //right page heading and footer
    rightRunningHeadEl.textContent = rightRunningHead;
    rightPageNumberEl.textContent = rightPageNumber;
    
    console.log(`left page: ${leftPageNumber}, ${leftRunningHead}, right page: ${rightPageNumber}, ${rightRunningHead}`);
};
showSpread(1);
