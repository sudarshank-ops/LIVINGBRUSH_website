// Living Brush — RIGHT HAND DRAW, LEFT HAND UI + COLOR

let video;
let handPose;
let hands = [];
let painting;
let px = null, py = null; // null = no previous position

let colors = [];
let selectedColor;
let brushMode = 0; // 0=smooth, 1=spray, 2=calligraphy

function preload() {
  handPose = ml5.handPose();
}

function gotHands(results) {
  hands = results;
}

function setup() {
  createCanvas(640, 480);
  colorMode(HSB, 360, 100, 100, 255);

  painting = createGraphics(width, height);
  painting.colorMode(HSB, 360, 100, 100, 255);
  painting.clear();

  // 4 colors — one per finger (index, middle, ring, pinky)
  colors = [
    color(197, 82, 95),   // index  → teal
    color(283, 69, 63),   // middle → purple
    color(344, 100, 93),  // ring   → pink
    color(32, 68, 97)     // pinky  → orange
  ];
  selectedColor = colors[0];

  video = createCapture(VIDEO);
  video.size(width, height);
  video.hide();

  handPose.detectStart(video, gotHands);
}

function draw() {
  background(0);

  // Mirror camera + painting
  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0);
  image(painting, 0, 0);
  pop();

  for (let h of hands) {
    // Mirrored canvas flips ml5 labels — swap them
    if (h.handedness === "Right") handleLeftHand(h);
    if (h.handedness === "Left")  handleRightHand(h);
  }

  drawBrushUI();
  drawHeader();
  drawClock();
}

// ================= LEFT HAND → BRUSH MODE + COLOR =================

function handleLeftHand(hand) {
  let thumb  = hand.keypoints[4];
  let index  = hand.keypoints[8];
  let middle = hand.keypoints[12];
  let ring   = hand.keypoints[16];
  let pinky  = hand.keypoints[20];

  // Mirror all keypoints to screen space
  let mThumb  = { x: width - thumb.x,  y: thumb.y  };
  let mIndex  = { x: width - index.x,  y: index.y  };
  let mMiddle = { x: width - middle.x, y: middle.y };
  let mRing   = { x: width - ring.x,   y: ring.y   };
  let mPinky  = { x: width - pinky.x,  y: pinky.y  };

  // Brush mode: index fingertip hovers over right-side buttons
  checkBrushHover(mIndex.x, mIndex.y);

  // Color selection: pinch each finger to thumb
  let fingers = [mIndex, mMiddle, mRing, mPinky];
  for (let i = 0; i < fingers.length; i++) {
    let d = dist(fingers[i].x, fingers[i].y, mThumb.x, mThumb.y);
    if (d < 30) selectedColor = colors[i];
  }

  // Show left index fingertip cursor
  noStroke();
  fill(hue(selectedColor), saturation(selectedColor), brightness(selectedColor), 200);
  ellipse(mIndex.x, mIndex.y, 16, 16);
}

// ================= RIGHT HAND → DRAW =================

function handleRightHand(hand) {
  let index = hand.keypoints[8];
  let thumb = hand.keypoints[4];

  // Mirror both to screen space
  let ix = width - index.x, iy = index.y;
  let tx = width - thumb.x, ty = thumb.y;

  let d = dist(ix, iy, tx, ty);

  if (d < 30) {
    // Draw immediately — no px/py guard for smooth & spray
    // For calligraphy, only draw line if we have a previous point
    if (brushMode === 2) {
      if (px !== null && py !== null) drawBrush(ix, iy);
    } else {
      drawBrush(ix, iy);
    }
    px = ix;
    py = iy;
  } else {
    // Not pinching — reset previous position
    px = null;
    py = null;
  }
}

// ================= BRUSH ENGINE =================

function drawBrush(x, y) {
  if (brushMode === 0) {
    // Smooth dot
    painting.noStroke();
    painting.fill(selectedColor);
    painting.ellipse(x, y, 12, 12);
  }

  else if (brushMode === 1) {
    // Spray — rebuild color with alpha (HSB mode requires this)
    let c = painting.color(
      hue(selectedColor),
      saturation(selectedColor),
      brightness(selectedColor),
      140
    );
    painting.noStroke();
    painting.fill(c);
    for (let i = 0; i < 8; i++) {
      painting.ellipse(x + random(-10, 10), y + random(-10, 10), 4, 4);
    }
  }

  else if (brushMode === 2) {
    // Calligraphy line from previous to current point
    painting.stroke(selectedColor);
    painting.strokeWeight(random(5, 12));
    painting.noFill();
    painting.line(px, py, x, y);
  }
}

// ================= UI =================

function drawBrushUI() {
  let x = width - 80, y = 110, s = 50;
  let labels = ["1", "2", "3"];

  for (let i = 0; i < 3; i++) {
    let isActive = brushMode === i;
    stroke(isActive ? color(60, 100, 95) : color(0, 0, 40));
    strokeWeight(isActive ? 2 : 1);
    fill(isActive ? color(60, 20, 95, 230) : color(0, 0, 70, 180));
    rect(x, y + i * 70, s, s, 10);

    noStroke();
    fill(0);
    textAlign(CENTER, CENTER);
    textSize(20);
    text(labels[i], x + s / 2, y + i * 70 + s / 2);
  }
}

function checkBrushHover(fx, fy) {
  let x = width - 80, y = 110, s = 50;
  for (let i = 0; i < 3; i++) {
    let yy = y + i * 70;
    if (fx > x && fx < x + s && fy > yy && fy < yy + s) brushMode = i;
  }
}

// ================= HEADER + CLOCK =================

function drawHeader() {
  textAlign(CENTER, CENTER);
  textSize(48);
  fill(270, 100, 100);
  stroke(0);
  strokeWeight(2);
  text("LIVING BRUSH 🖌️", width / 2, 40);
}

function drawClock() {
  noStroke();
  fill(180, 100, 100);
  textSize(18);
  textFont('monospace');
  textAlign(RIGHT, CENTER);
  text(nf(hour(), 2) + ":" + nf(minute(), 2) + ":" + nf(second(), 2), width - 12, height - 15);
}

// ================= CLEAR =================

function keyPressed() {
  if (key === 'c' || key === 'C') painting.clear();
}
