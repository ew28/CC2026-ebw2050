let pMapper;
let oceanMap; 
let octoQuad;
let leftRockQuad;
let rightRockQuad;
let size = 300;

let lampX;
let lampY;
let glowY = 200;
let glowX = 245;
let octoRad = 300;
let lampColor;
let targetColor;
let lastUpdate = 0;

let blinkMin = 3000;
let blinkMax = 7000;
let blinkLength = 250;
let nextBlink = 2500;
let blinkStart = -1000;

let oceanBack;
let particlesX = [];
let particlesY = [];
let particlesSize = [];
let fish = [];

function setup() {
    // createCanvas(800, 600, WEBGL);
    createCanvas(windowWidth, windowHeight, WEBGL);

    pMapper = createProjectionMapper(this);
    oceanMap = pMapper.createBezierMap(14);
    octoQuad = pMapper.createBezierMap(8);
    // leftRockQuad = pMapper.createQuadMap(size, size);
    // rightRockQuad = pMapper.createQuadMap(size, size);

    lampX = 400 + glowX;
    lampY = 400 + glowY;
    lampColor = color(40, 120, 200);
    targetColor = lampColor;

    oceanBack = oceanBackground();

    // floating ocean particles
    for(let i = 0; i < 70; i++) {
        particlesX.push(random(width));
        particlesY.push(random(height));
        particlesSize.push(random(1.5, 4));
    }

    let totalFish = 15;
    for(let i = 0; i < totalFish; i++) {
        fish.push(new Fish(800, 800, i, totalFish));
    }
}

function draw() {
    // let t = millis() * 0.0015;

    // background(10, 25, 45);
    //change to background(0) for actual projection
    background(0);
    oceanMap.displaySketch(drawOcean, 0, 0, windowWidth, windowHeight);
    // leftRockQuad.displaySketch(drawLeftRock, 0, 0, size, size);
    // rightRockQuad.displaySketch(drawRightRock, 0, 0, size, size);
    octoQuad.displaySketch(drawOcto, 0, 0, size, size);
}

function drawOcean(ocean) {
    // pond.push();
    // pond.translate(x, y);
    let w = ocean.width;
    let h = ocean.height;
    let t = millis() * 0.0015;

    // pond.background(10, 25, 50, 40);

    let fishCollided = null;
    let closestDist = Infinity;

    for (let f of fish) {
        f.update(w, h);

        let d = dist(f.x, f.y, lampX, lampY);
        if(d < octoRad + f.rad) {
            if(d < closestDist) {
                closestDist = d;
                fishCollided = f;
            }
        }
    }

    // changes lamp color to color of fish near lamp
    if(fishCollided) {
        targetColor = ocean.color(fishCollided.lampR, fishCollided.lampG, fishCollided.lampB);

        if(millis() - lastUpdate > 200) {
            sendColorToLight(fishCollided.lampR, fishCollided.lampG, fishCollided.lampB);
            lastUpdate = millis();
        }
    }

    lampColor = lerpColor(lampColor, targetColor, 0.05);

    // lamp color values
    let lampR = red(lampColor);
    let lampG = green(lampColor);
    let lampB = blue(lampColor);

    ocean.noStroke();
    ocean.image(oceanBack, 0, 0);

    // for(let i = 0; i < 5; i++) {
    //     let x = noise(i * 20, t * 0.08) * w;
    //     let y = noise(i * 20 + 100, t * 0.08) * h;
    //     for(let layer = 0; layer < 4; layer++) {
    //         if(i % 2 === 0) {
    //             ocean.fill(90, 175, 225, 9);
    //         } else {
    //             ocean.fill(60, 90, 190, 9);
    //         }
    //         watercolorIllusion(ocean, x, y, 300 + i * 30, 170 + i * 15, i * 9 + layer * 0.4 + t * 0.15);
    //     }
    // }

    // sunlight from surface
    for(let i = 0; i < 5; i++) {
        let x = i * 200 - 60 + sin(t * 0.5 + i) * 40;
        for(let layer = 0; layer < 4; layer++) {
            let column = 1 - layer * 0.25;
            ocean.fill(200, 240, 255, 4);
            ocean.quad(x, 0, x + 60, 0, x + 60 + 200 * column, x + 120 * column, w * column);
        }
    }

    // light near surface
    for(let i = 0; i < 10; i++) {
        let x = noise(i * 5, t * 0.15) * w;
        let y = noise(i * 5 + 50, t * 0.15) * h;
        let size = 60 + noise(i, t * 0.3) * 80;
        ocean.fill(210, 245, 255, 10);
        watercolorIllusion(ocean, x, y, size * 0.7, i * 3 + t * 0.4);
    }

    // glow around lamp
    for(let i = 320; i > 40; i -= 40) {
        ocean.fill(lampR, lampG, lampB, 8);
        ocean.circle(lampX, lampY, i * 2);
    }

    drawCurrents(ocean, t);

    // little ocean particles !!
    ocean.noStroke();
    for(let i = 0; i < particlesX.length; i++) {
        particlesY[i] = particlesY[i] + 0.1 + particlesSize[i] * 0.05;
        particlesX[i] = particlesX[i] + sin(t + i) * 0.2;
        if(particlesY[i] > h + 5) {
            particlesY[i] = -5;
            particlesX[i] = random(w);
        }
        ocean.fill(220, 240, 255, 60);
        ocean.circle(particlesX[i], particlesY[i], particlesSize[i]);
    }

    // sensor (she kinda looks like radar? idk if i wanna keep her)
    // privy to the octopus's inner thoughts
    let fishNear = (fishCollided !== null);

    ocean.noFill();
    for(let i = 0; i < 3; i++) {
        let progress = (t * 0.25 + i * 0.33) % 1; // 0 to 1
        let ringSize = progress * octoRad;
        let ringAlpha = (1 - progress) * 80; // fades as expanding
        if(fishNear) {
            ringAlpha = (1 - progress) * 220; // brighter when fish near
        }
        ocean.stroke(lampR, lampG, lampB, ringAlpha);
        ocean.strokeWeight(2);
        ocean.circle(lampX, lampY, ringSize * 2);
    }

    for(let f of fish) {
        f.display(ocean);
    }
}

// function watercolorIllusion(ocean, x, y, w, h, layers = 4) {
//     for(let i = 0; i < layers; i++) {
//         ocean.beginShape();
//         for(let a = 0; a < TWO_PI; a += 0.4) {
//             let n = noise(cos(a) + i * 10, sin(a) + i * 10, millis() * 0.0003);
//             let wobble = map(n, 0, 1, 0.85, 1.15);
//             ocean.vertex(x + cos(a) * w * 0.5 * wobble, y + sin(a) * h * 0.5 * wobble);
//         }
//         ocean.endShape(CLOSE);
//     }
// }

function drawOcto(octo) {
    // console.log("drawing octo");
    // octo.background(0);
    // console.log(octo.width, octo.height);
    // octo.noStroke();
    // octo.fill(255);
    // octo.circle(octo.width / 2, octo.height / 2, 100);

    let t = millis() * 0.001;
    let cx = size / 2;

    let darken = lerpColor(lampColor, color(0), 0.35); // lamp color but darker

    octo.noStroke();

    // mantle + main head
    let breath = sin(t * 1.5) * 6; // grows and shrinks so she looks squishyyy
    octo.fill(lampColor);
    octo.ellipse(cx, size * 0.42, size * 0.80 + breath, size * 0.83 - breath);
    octo.ellipse(cx, size * 0.72, size, size * 0.56);

    octo.fill(red(darken), green(darken), blue(darken), 140);

    // spots for mantle
    octo.circle(cx - 55, 70, 34);
    octo.circle(cx + 35, 45, 24);
    octo.circle(cx + 60, 115, 38);
    octo.circle(cx - 70, 150, 24);
    octo.circle(cx + 5, 160, 28);
    octo.circle(cx - 20, 100, 18);

    /* for keeping eyes hydrated
    tracks time passed for blinking, 
    then chooses new random time */
    if(millis() > nextBlink) {
        blinkStart = millis();
        nextBlink = millis() + random(blinkMin, blinkMax);
    }

    let blinkAmt = 0;
    let timeSinceBlink = millis() - blinkStart;
    if(timeSinceBlink < blinkLength) {
        blinkAmt = sin(map(timeSinceBlink, 0, blinkLength, 0, PI));
    }
    // let eyeOpen = 1 - blinkAmt;

    // eyes
    for(let side of [-1, 1]) {
        let eyeX = cx + side * 78;
        let eyeY = 205;

        // squishing eyes = blinking ~illusion~
        octo.fill(255, 230, 150);
        octo.circle(eyeX, eyeY, 66); // eye
        octo.fill(10);
        octo.ellipse(eyeX, eyeY, 44, 14); // slit pupil
        octo.fill(darken); // give her an eyelid
        octo.arc(eyeX, eyeY, 66, 66, PI + 0.45, TWO_PI - 0.45, CHORD); // lid

        // here is where the squishing occurs
        if(blinkAmt > 0.7) {
            octo.stroke(darken);
            octo.strokeWeight(4);
            octo.line(eyeX - 30, eyeY, eyeX + 30, eyeY);
            octo.noStroke();
        }
    }
}

function watercolorIllusion(ocean, x, y, w, h, seed) {
    ocean.beginShape();
    for(let a = 0; a < TWO_PI; a += 0.15) {
        // smooth "watercolory" effect --> wobbly "bleeding" edges
        let wobble = noise(cos(a) * 1.3 + seed, sin(a) * 1.3 + seed);
        let size = 0.5 + wobble * 0.85;
        ocean.vertex(x + cos(a) * w * 0.5 * size, y + sin(a) * h * 0.5 * size);
    }
    ocean.endShape(CLOSE);
}

function oceanBackground() {
    let bg = createGraphics(width, height);
    bg.noStroke();

    // light base
    for(let y = 0; y <= bg.height; y += 4) {
        let k = y / bg.height;
        bg.fill(lerp(30, 4, k), lerp(120, 10, k), lerp(160, 40, k));
        bg.rect(0, y, bg.width, 4);
    }

    // layers of color + "pooling paint"
    for(let i = 0; i < 45; i++) {
        let x = random(bg.width);
        let y = random(bg.height);
        let w = random(120, 320);
        let h = w * random(0.35, 0.85);

        // color based on "depth"
        let r = 70;
        let g = 50;
        let b = 150;
        if(y < bg.height * 0.35) {
            r = 40;
            g = 170;
            b = 190;
        } else if(y < bg.height * 0.7) {
            r = 30;
            g = 100;
            b = 170;
        }

        bg.noStroke();
        for(let layer = 0; layer < 6; layer++) {
            bg.fill(r, g, b, 14);
            watercolorIllusion(bg, x, y, w + random(0.85, 1.05), h, i * 7 + layer * 0.35);
        }

        bg.noFill();
        bg.stroke(r * 0.45, g * 0.45, b * 0.55, 55);
        bg.strokeWeight(2);
        watercolorIllusion(bg, x, y, w, h, i * 7);
    }

    // sunlight glow
    bg.noStroke();
    for(let i = 0; i < 8; i++) {
        bg.fill(190, 240, 255, 10);
        watercolorIllusion(bg, random(bg.width), random(bg.height), random(180, 320), random(70, 130), i + 500);
    }

    // grain for paper effect
    for(let i = 0; i < 14000; i++) {
        if(random() < 0.5) {
            bg.stroke(255, random(5, 20));
        } else {
            bg.stroke(0, random(5, 20));
        }
        bg.strokeWeight(random(1, 2.4));
        bg.point(random(bg.width), random(bg.height));
    }
    return bg;
}

// ocean currents (wavy lines) start wide/faint, get thin/dark
function drawCurrents(ocean, t) {
    ocean.noFill();

    for(let i = 0; i < 2; i++) {
        if(i === 0) {
            ocean.strokeWeight(14);
        } else {
            ocean.strokeWeight(2); 
        }

        for(let y = 20; y <= ocean.height; y += 40) {
            let fade = map(y, 0, ocean.height, 1, 0.35);
            if(i === 0) {
                ocean.stroke(130, 210, 255, 7 * fade);
            } else {
                ocean.stroke(130, 210, 255, 30 * fade);
            }

            ocean.beginShape();
            for(let x = 0; x <= ocean.width; x += 20) {
                let n = noise(x * 0.005, y * 0.05, t * 0.8);
                let wave = sin(t * 2 + x * 0.02 + y * 0.1) * (15 * n) + (n * 25 - 12);
                ocean.vertex(x, y + wave);
            }
            ocean.endShape();
        }
    }
}

/* class defines a fish that moves around the canvas. */
class Fish {
    constructor(w, h, i, total) {
        this.x = random(w * 0.1, w * 0.9);
        this.y = random(h * 0.1, h * 0.9);

        // swim speed & swish speed
        this.vx = random(0.6, 1.4) * random([-1, 1]);
        this.vy = random(-0.3, 0.3);
        this.tilt = 0; // nose point for fish to swim toward

        this.rad = random(25, 55);
        this.swishSpeed = random(0.004, 0.007);

        // set random hue value
        this.h = (i / total) * 360 + 15;
        // let hue = (i / total) * 360;
        // this.h = (hue + random(-12, 12) + 360) % 360;

        let pastel = hsbToRgb(this.h, random(32, 45), random(94, 100));
        this.r = pastel[0];
        this.g = pastel[1];
        this.b = pastel[2];

        let vivid = hsbToRgb(this.h, 95, 92);
        this.lampR = vivid[0];
        this.lampG = vivid[1];
        this.lampB = vivid[2];

        this.bubbles = [];
    }

    update(w, h) {
        this.x += this.vx;
        this.y += this.vy;

        // if(this.x > w + this.rad) {
        //     this.x = w - this.rad;
        // }

        // if(this.x < -this.rad) {
        //     this.x = w + this.rad;
        // }
        if(this.x > w - this.rad) { this.x = w - this.rad; this.vx = -abs(this.vx); }
        if(this.x < this.rad) { this.x = this.rad; this.vx = abs(this.vx); }
        if(this.y > h - this.rad) { this.y = h - this.rad; this.vy = -abs(this.vy); }
        if(this.y < this.rad) { this.y = this.rad; this.vy = abs(this.vy); }

        // fish stay in the ocean (no floor no sky)
        if(this.y < this.rad || this.y > h - this.rad) this.vy *= -1;

        // swimming direction based on nose point
        let targetTilt = atan2(this.vy, abs(this.vx)) * 0.5;
        this.tilt = lerp(this.tilt, targetTilt, 0.1);

        // create bubbles when fish swims
        if(frameCount % 12 === 0) {
            this.bubbles.push({
                xPos: this.x,
                yPos: this.y,
                r: random(2, 5),
                alpha: 160
            });
        }

        // makes bubbles float
        for(let i = this.bubbles.length - 1; i >= 0; i--) {
            let bub = this.bubbles[i];
            bub.yPos -= 0.8;
            bub.xPos += random(-0.3, 0.3);
            bub.alpha -= 2;

            if(bub.alpha <= 0) {
                this.bubbles.splice(i, 1);
            }
        }
    }

    display(ocean) {
        if(!ocean) return;

        ocean.noFill();
        ocean.strokeWeight(1.5);

        for(let bub of this.bubbles) {
            ocean.stroke(200, 235, 255, bub.alpha);
            ocean.ellipse(bub.xPos, bub.yPos, bub.r * 2);
        }

        let rad = this.rad;
        let t = millis() * this.swishSpeed;
        let dir = this.vx > 0 ? 1 : -1; // 1: face right, -1: face left

        // swish values for movement
        let midSwish = sin(t - 0.7) * (rad * 0.06);
        let lowSwish = sin(t - 1.4) * (rad * 0.12);
        let tailAngle = sin(t - 2.1) * 0.35;

        ocean.push();
        ocean.translate(this.x, this.y);
        ocean.scale(dir, 1); // flip when left
        ocean.rotate(this.tilt);
        ocean.noStroke();

        // middle body swish
        ocean.push();
        ocean.translate(-rad * 0.2, midSwish);

        // dorsal fin
        ocean.fill(this.r, this.g, this.b, 190);
        ocean.triangle(-rad * 0.3, -rad * 0.28, rad * 0.15, -rad * 0.28, -rad * 0.2, -rad * 0.52);
        ocean.triangle(-rad * 0.05, rad * 0.28, rad * 0.2, rad * 0.28, -rad * 0.05, -rad * 0.46);
        ocean.pop(); 

        // head + body front
        ocean.fill(this.r, this.g, this.b);
        ocean.ellipse(rad * 0.35, 0, rad * 1.1, rad * 0.7);

        // mid body
        ocean.push();
        ocean.translate(-rad * 0.2, midSwish);
        ocean.ellipse(0, 0, rad * 1.0, rad * 0.62);

        // rear body
        ocean.push();
        ocean.translate(-rad * 0.4, lowSwish - midSwish);
        ocean.ellipse(0, 0, rad * 1.0, rad * 0.38);

        // tail
        ocean.push();
        ocean.translate(-rad * 0.3, 0);
        ocean.rotate(tailAngle);

        let ctx = ocean.drawingContext;
        ctx.fillStyle = `rgba(${this.r}, ${this.g}, ${this.b}, 0.82)`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-rad * 0.2, -rad * 0.05, -rad * 0.4, -rad * 0.3, -rad * 0.65, -rad * 0.4);
        ctx.bezierCurveTo(-rad * 0.45, -rad * 0.15, -rad * 0.45, rad * 0.15, -rad * 0.65, rad * 0.4);
        ctx.bezierCurveTo(-rad * 0.4, rad * 0.3, -rad * 0.2, rad * 0.05, 0, 0);
        ctx.closePath();
        ctx.fill();

        ocean.pop(); // tail
        ocean.pop(); // lower
        ocean.pop(); // mid

        // belly
        ocean.fill(255, 70);
        ocean.ellipse(rad * 0.3, rad * 0.14, rad * 0.9, rad * 0.26);

        // fins
        ocean.push();
        ocean.translate(rad * 0.25, rad * 0.1);
        ocean.rotate(0.5 + sin(t * 2) * 0.3);
        ocean.fill(this.r, this.g, this.b, 200);
        ocean.ellipse(-rad * 0.16, 0, rad * 0.45, rad * 0.16);
        ocean.pop();

        let eyeX = rad * 0.62;
        let eyeY = -rad * 0.1;
        ocean.fill(255);
        ocean.circle(eyeX, eyeY, rad * 0.3);
        // ocean.fill(10);
        // ocean.ellipse(eyeX, eyeY, rad * 0.3);
        ocean.fill(10);
        ocean.circle(eyeX + rad * 0.03, eyeY, rad * 0.16);

        // gills
        ocean.noFill();
        ocean.stroke(0, 70);
        ocean.strokeWeight(1.5);
        ocean.arc(rad * 0.25, 0, rad * 0.24, rad * 0.44, -HALF_PI, HALF_PI, OPEN);

        ocean.pop(); // main
    }
}

function hsbToRgb(h, s, v) {
    s = s / 100;
    v = v / 100;
    let rgb = [];
    for(let n of [5, 3, 1]) {
        let k = (n + h / 60) % 6;
        let m = Math.max(0, Math.min(Math.min(k, 4 - k), 1));
        rgb.push(v * (1 - s * m) * 255);
    }
    return rgb;
}

async function sendColorToLight(r, g, b) {
    try {
        let response = await fetch("http://localhost:3000/set-color",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ r: r, g: g, b: b })
        });
        let status = await response.json();
        console.log("Local Light Update: ", status);
    } catch(err) {
        console.error("Local server error: ", err);
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    pMapper.windowResized();
}

function keyPressed() {
    switch(key) {
        case "c":
            pMapper.toggleCalibration();
            break;
        case "f":
            let fs = fullscreen();
            fullscreen(!fs);
            break;
        case "l":
            pMapper.load("maps/map.json");
            break;
        case "s":
            pMapper.save("maps/map.json");
            break;
    }
}