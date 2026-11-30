let pMapper; // mapper instance
let evaQuad; // one face

// let bubbleX;
// let bubbleY;

// let numB = 20;
// let min = 20;
// let max = 50;
// let bubbles = [];

let numStar = 100;
// let min = 20;
// let max = 50;
let min = 1;
let max = 5;
let star = [];
// let bubbles = [];

function setup() {
    // p5.mapper needs WEBGL in createCanvas
    createCanvas(windowWidth, windowHeight, WEBGL);
    // create the mapper
    pMapper = createProjectionMapper(this);
    // create one quad surface
    evaQuad = pMapper.createQuadMap(400, 400);

    // for (i = 0; i < numB; i++){
    //     bubbles.push({
    //         x: random(0, evaQuad.width), y: random(0, evaQuad.height),
    //         xSpeed: random(0, 5), ySpeed: random(0, 5),
    //         size: random(min, max),
    //         r: random(255), g: random(255), bl: random(255), trans: random(25, 200)
    //     });
    // }

    for (i = 0; i < numStar; i++){
        star.push({
            x: random(0, evaQuad.width), y: random(0, evaQuad.height),
            size: random(min, max), growth: random(-0.5, 0.5)
        });
    }

    // if you want to position items in your sketch
    // do so with the quad you're targeting
    // for (i = 0; i < numB; i++){
    //     bubbles.push({
    //         x: random(0, evaQuad.width), y: random(0, evaQuad.height),
    //         xSpeed: random(0, 5), ySpeed: random(0, 5),
    //         size: random(min, max),
    //         r: random(255), g: random(255), bl: random(255), trans: random(25, 200)
    //     });
    // }
    // bubbleX = evaQuad.width / 2;
    // bubbleY = evaQuad.height / 2;
}

function draw() {
    background(0);
    //pass the name of a drawing function into displaySketch()
    evaQuad.displaySketch(evaDrawing);
}

// p5.mapper passes an offscreen canvas (mySketch) into this function
function evaDrawing(evaSketch) {
    // anything drawn on this surface needs 'mySketch.' in front of it
    evaSketch.background(18, 35, 59);
    // evaSketch.stroke(0);
    // evaSketch.strokeWeight(4);
    // evaSketch.line(0, 0, 400, 400); // diagonal line across the quad
    evaSketch.noStroke();
    // evaSketch.fill(0);
    
    for(s of star){
        evaSketch.fill(255);
        evaSketch.ellipse(s.x, s.y, s.size, s.size);
        s.size += s.growth;
        if(s.size >= max || s.size <= min){
            s.growth *= -1;
        }
    }
    
    // for(b of bubbles){
    //     evaSketch.fill(b.r, b.g, b.bl, b.trans);
    //     evaSketch.ellipse(b.x, b.y, b.size, b.size);
    //     b.x += b.xSpeed;
    //     b.y += b.ySpeed;
    //     if((b.x > evaQuad.width || b.x < 0)){
    //         b.xSpeed *= -1;
    //     } else if(b.y > evaQuad.height || b.y < 0){
    //         b.ySpeed *= -1;
    //     }
    // }
    // evaSketch.ellipse(ballx, evaQuad.height/2, 150);
    // ballx += 1;
    // if(ballx>evaQuad.width+75)ballx=-75;
}

function keyPressed() {
    if (key === "c") {
        pMapper.toggleCalibration();
    }
    if (key === "s") {
        pMapper.save("map.json");
    }
    if (key === "l") {
        pMapper.load("maps/map.json");
    }
    // if (key === "f"){

    // }
}