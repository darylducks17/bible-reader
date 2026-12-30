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
const leftTextEl = document.querySelector(".page-left .text");
const rightTextEl = document.querySelector(".page-right .text");
const leftRunningHeadEl = document.querySelector(".page-left .running-head");
const leftPageNumberEl = document.querySelector(".page-left .page-number");
const rightRunningHeadEl = document.querySelector(".page-right .running-head");
const rightPageNumberEl = document.querySelector(".page-right .page-number");

//reacting to a click
const rightPage = document.querySelector(".page-right");
rightPage.addEventListener("click", () => {
    //console.log("forward");
    if (currentPageNumber < pages.length - 1) {
        currentPageNumber = currentPageNumber + 2;
    }    
    //console.log(`page ${currentPageNumber}`);
    showSpread(currentPageNumber);
});

const leftPage = document.querySelector(".page-left");
leftPage.addEventListener("click", () => {
    //console.log("back");
    if (currentPageNumber > 1) {
        currentPageNumber = currentPageNumber - 2;
    }
    //console.log(`page ${currentPageNumber}`);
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
    {
        number: 1, 
        runningHead: "Luke 15:1-7", 
        heading: "The lost sheep",
        chapter: 15,
        //lists inside an object
        verses: [
            {number: 1, text: "Now all the tax collectors and sinners were coming close to him to hear him."}, 
            {number: 2, text: 'The Pharisees and the scribes murmured, saying, "This man welcomes sinners, and eats with them."'},
            {number: 3, text: "He told them this parable."},
            {number: 4, text: "Which of you men, if you had one hundred sheep, and lost one of them, wouldn't leave the ninety-nine in the wilderness, and go after the one that was lost, until he found it?"},
            {number: 5, text: "When he has found it, he carries it on his shoulders, rejoicing."},
            {number: 6, text: "When he comes home, he calls together his friends and his neighbors, saying to them, 'Rejoice with me, for I have found my sheep which was lost!'"},
            {number: 7, text: "I tell you that even so there will be more joy in heaven over one sinner who repents, than over ninety-nine righteous people who need no repentance."}
        ]
    }, 
    {
        number: 2, 
        runningHead: "Luke 15:8-10", 
        heading: "The lost coin",
        verses: [
            {number: 8, text: "Or what woman, if she had ten drachma coins, if she lost one drachma coin, wouldn't light a lamp, sweep the house, and seek diligently until she found it?"},
            {number: 9, text: "When she has found it, she calls together her friends and neighbors, saying, 'Rejoice with me, for I have found the drachma which I had lost.'"},
            {number: 10, text: 'Even so, I tell you, there is joy in the presence of the angels of God over one sinner repenting."'}
        ]   
    },
    {
        number: 3, 
        runningHead: "Luke 15:11-16", 
        heading: "The lost son",
        verses: [
            {number: 11, text: 'Jesus said, "A certain man had two sons.'},
            {number: 12, text: "The younger of them said to his father, 'Father, give me the share of the property that falls to me.' So he divided his property between them."},
            {number: 13, text: "Not many days later, the younger son gathered all together and traveled to a distant country. There he wasted his property with riotous living."},
            {number: 14, text: "When he had spent everything, a severe famine occurred in that country. He began to be in need."},
            {number: 15, text: "So he went and joined himself to one of the citizens of that country. He sent him into his fields to feed pigs."},
            {number: 16, text: "He longed to fill his stomach with the pods that the pigs were eating, but no one gave him anything."}
        ]
    },
    {
        number: 4, 
        runningHead: "Luke 15:17-21", 
        verses: [
            {number: 17, text: "When he came to his senses, he said, 'How many of my father's hired servants have bread enough and to spare, but I perish here with hunger!"},
            {number: 18, text: "I will arise and go to my father, and will say to him, Father, I have sinned against heaven and before you."},
            {number: 19, text: "I am no longer worthy to be called your son. Make me as one of your hired servants.'"},
            {number: 20, text: "So he arose and went to his father. But while he was still a long way off, his father saw him and was moved with compassion. He ran and fell on his neck and kissed him."},
            {number: 21, text: "The son said to him, 'Father, I have sinned against heaven and before you. I am no longer worthy to be called your son.'"}
        ]
    },
    {
        number: 5, 
        runningHead: "Luke 15:22-27", 
        verses: [
            {number: 22, text: "But the father said to his servants, 'Bring out the best robe and put it on him. Put a ring on his hand and sandals on his feet."},
            {number: 23, text: "Bring the fatted calf and kill it. Let us eat and be merry."},
            {number: 24, text: "For this my son was dead and is alive again. He was lost and is found.' And they began to be merry."},
            {number: 25, text: "Now his older son was in the field. When he came and drew near to the house, he heard music and dancing."},
            {number: 26, text: "He called one of the servants and asked what these things meant."},
            {number: 27, text: "The servant said to him, 'Your brother has come, and your father has killed the fatted calf because he has received him back safe and sound.'"}
        ]
    },
    {
        number: 6, 
        runningHead: "Luke 15:28-32",
        verses: [
            {number: 28, text: "But he was angry and would not go in. His father came out and entreated him."},
            {number: 29, text: "He answered his father, 'Look! For so many years I have served you, and I have never disobeyed your commandment. Yet you never gave me a young goat that I might make merry with my friends."},
            {number: 30, text: "But when this son of yours came, who has devoured your property with prostitutes, you killed the fatted calf for him.'"},
            {number: 31, text: "He said to him, 'Son, you are always with me, and all that is mine is yours."},
            {number: 32, text: 'It was fitting to make merry and be glad, for this your brother was dead and is alive again. He was lost and is found."'}
        ]
    }   
];
//console.log(pages.length);
//console.log(pages[0].runningHead); 
//console.log(pages[1].verses[0].number);

//for loop runs the same steps once for each item in a list
/*for (const verse of pages[0].verses) {
    console.log(`${verse.number}  ${verse.text}`);
}*/

//loop to build text
/* let list = "";
for (const verse of pages[0].verses) {
    list += `<p><sup>${verse.number}</sup>${verse.text}</p>`;
}
console.log(list) */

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
//const result = buildPageText(pages[3]);
//console.log(result)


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
    leftTextEl.innerHTML = buildPageText(left);
    //right page heading and footer
    rightRunningHeadEl.textContent = rightRunningHead;
    rightPageNumberEl.textContent = rightPageNumber;
    rightTextEl.innerHTML = buildPageText(right);
    
    //console.log(`left page: ${leftPageNumber}, ${leftRunningHead}, right page: ${rightPageNumber}, ${rightRunningHead}`);
};

// have to put this here so that the first spread shows up when the page loads when the HTML is gone
showSpread(1);
