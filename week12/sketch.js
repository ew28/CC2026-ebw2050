
let classifier;
let url = 'https://teachablemachine.withgoogle.com/models/t-zuUt9ZN/';

let levels = [];
let currLev = 0;

let lives = 3;
let aiLives = 3;
let score = 0;
let aiScore = 0;

let gameState = "START";
let isEval = false;
let playPrevFeedback = "";
let aiPrevFeedback = "";

async function setup() {
    createCanvas(800, 600);
    
    classifier = await ml5.imageClassifier(url);

    let pairs = [];
    for(let i = 1; i <= 30; i++) {
        pairs.push(i);
    }

    for(let i = 0; i < 7; i++) {
        let ran = floor(random(pairs.length));
        let num = pairs.splice(ran, 1);

        let edible = await loadImage(`assets/edible/mushroom${num}.jpg`);
        let poison = await loadImage(`assets/poisonous/mushroom${num}.jpg`);

        levels.push({
            edi: edible,
            poi: poison,
            ediLeft: random() > 0.5
        });
    }
}

function draw() {
    background(35, 55, 40);

    if(gameState === "START") {
        startScreen();
    } else if(gameState === "PLAY" || gameState === "FEEDBACK") {
        gameScreen();
    } else if(gameState === "WIN" || gameState === "GAME_OVER") {
        endScreen();
    }

    function startScreen(){
        fill(255);
        textAlign(CENTER, CENTER);
        textSize(32);
        text("Player v.s. AI: Wilderness Survival", width / 2, height / 2 - 30);
        textSize(18);
        fill(200);
        text("Are you more wilderness savy than a robot?", width / 2, height / 2 + 20);

        fill(60, 120, 80);
        stroke(255);
        strokeWeight(2);
        rect(300, height / 2 + 45, 200, 50, 10);
        fill(255);
        noStroke();
        textSize(20);
        text("Start Game", width / 2, height / 2 + 70);
    }
}

    function gameScreen(){
        let lvl = levels[currLev];

        fill(255);
        textSize(20);
        textAlign(LEFT, TOP);
        text(`Level ${currLev + 1} / 7`, 40, 20);
        text(`Player: ${"♥️ ".repeat(lives)} (${score} pts)`, 40, 50);
        text(`AI Model: ${"🩶 ".repeat(aiLives)} (${aiScore} pts)`, width - 300, 50);

        let leftX = 80;
        let rightX = 420;
        let cardY = 90;
        let cardW = 300;
        let cardH = 300;

        if(lvl.ediLeft) {
            image(lvl.edi, 80, 100, 300, 300);
            image(lvl.poi, 420, 100, 300, 300);
        } else {
            image(lvl.poi, 80, 100, 300, 300);
            image(lvl.edi, 420, 100, 300, 300);
        }

        if(gameState === "FEEDBACK") {
            noFill();
            strokeWeight(8);

            if(lvl.ediLeft) {
                stroke(40, 220, 100);
                rect(leftX, cardY, cardW, cardH);
                stroke(240, 70, 70);
                rect(rightX, cardY, cardW, cardH);
            } else {
                stroke(240, 70, 70);
                rect(leftX, cardY, cardW, cardH);
                stroke(40, 220, 100);
                rect(rightX, cardY, cardW, cardH);
            }

            fill(255);
            noStroke();
            textSize(18);
            textAlign(CENTER);
            text(playPrevFeedback, width / 2, 440);
            text(aiPrevFeedback, width / 2, 410);

            fill(70, 130, 100);
            stroke(255);
            strokeWeight(2);
            rect(300, 470, 200, 45, 10);
            fill(255);
            noStroke();
            textSize(18);
            text("Next Level >", width / 2, 485);
        } else {
            fill(220);
            noStroke();
            textSize(18);
            textAlign(CENTER);
            text("Option A", 230, 415);
            text("Option B", 570, 415);
        }
    }

    function endScreen() {
        textAlign(CENTER, CENTER);
        fill(255);

        if(gameState === "WIN") {
            text("You have better wilderness skills than the AI!", width / 2, height / 2);
        } else {
            text("The AI has out-survived you in the wilderness :(", width / 2, height / 2);
        }

        textSize(20);
        fill(200);
        text(`FINAL! You : ${score} | AI : ${aiScore}`, width / 2, height / 2 + 40);

        fill(180, 70, 70);
        stroke(255);
        strokeWeight(2);
        rect(300, height / 2 + 70, 200, 50, 10);
        fill(255);
        noStroke();
        textSize(20);
        text("Retry?", width / 2, height / 2 + 95);
    }

async function mousePressed() {
    if(gameState === "START") {
        if(mouseX > 300 && mouseX < 500 && mouseY > height / 2 + 45 && mouseY < height / 2 + 95){ // rect(300, height / 2 + 45, 200, 50, 10); 50
            gameState = "PLAY";
        }
        return;
    }

    if(gameState === "PLAY") {
        let lvl = levels[currLev];
        let clickL = mouseX > 80 && mouseX < 380 && mouseY > 100 && mouseY < 400;
        let clickR = mouseX > 420 && mouseX < 720 && mouseY > 100 && mouseY < 400;

        if(!clickL && !clickR) return;

        let playerEdi = (clickL && lvl.ediLeft) || (clickR && !lvl.ediLeft);
        if(playerEdi) {
            score += 10;
        } else {
            lives--;
            score -= 10;
        }

        let imgL = lvl.ediLeft ? lvl.edi : lvl.poi;
        let results = await classifier.classify(imgL);
        let topLabel = results[0].label.toLowerCase();
        let aiEdi = (topLabel === "edi");

        let aiCEdi = (aiEdi && lvl.ediLeft) || (!aiEdi && !lvl.ediLeft);
        if(aiCEdi) {
            aiScore += 10;
        } else {
            aiLives--;
            aiScore -= 10;
        }

        playPrevFeedback = `You chose ${playerEdi ? "correctly! Enjoy your snack" : "incorrectly! Yikes... look more carefully next time"}`;
        aiPrevFeedback = `AI chose ${aiCEdi ? "correctly! Sure hope you can keep up" : "incorrectly! Great for you ... not so great for it"}`;
        gameState = "FEEDBACK";
        return;
    }

    if(gameState === "FEEDBACK") {
        if(mouseX > 300 && mouseX < 500 && mouseY > 470 && mouseY < 515) { // rect(300, 470, 200, 45, 10);
            currLev++;

            if(lives <= 0) {
                gameState = "GAME_OVER";
            } else if (aiLives <= 0) {
                gameState = "WIN";
            } else if(currLev >= levels.length) {
                gameState = (score >= aiScore) ? "WIN" : "GAME_OVER";
            } else {
                gameState = "PLAY";
            }
        }
        return;
    }
}
