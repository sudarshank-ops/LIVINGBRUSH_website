// Hand Pose Drawing with Color Selection + Brush UI

let video;
let handPose;
let hands = [];
let painting;
let px = 0;
let py = 0;

let colors = [];
let selectedColor;
let brushMode = 0; // 0 = smooth, 1 = spray, 2 = calligraphy

  
  function preload() {
// Initialize HandPose model without flipped video input
  handPose = ml5.handPose();
}

function gotHands(results) {
  hands = results;
}

function setup() {
  createCanvas(640,480);
  colorMode(HSB);

  // Create an off-screen graphics buffer for painting
  painting = createGraphics(640,480);
  painting.colorMode(HSB);
  painting.clear();

  // Define colors for each finger
  colors = [
    color(197, 82, 95), // Index finger - #2d7df4
    color(283, 69, 63), // Middle finger - #01b410
    color(344, 100, 93), // Ring finger - #EC015A
    color(32, 68, 97) // Pinky finger - #f8e74f
  ];
  selectedColor = colors[0];

  // Webcam without flipping
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  
  // Start detecting hands
  handPose.detectStart(video, gotHands);
}

function draw() {
  push();
  image(video, 0, 0);
  image(painting, 0,0);

   let leftHand = null;


    // Separate detected hands into left and right
    for (let hand of hands) {
      if (hand.handedness === "Left") 
        
        leftHand = hand;

      if (hand.handedness === "Right") 
        handleRightHand(hand);
      
    }

    // Drawing with left hand pinch
    if (leftHand) 
    drawWithLeftHand(leftHand);
 

  drawHeader();
  drawClock();
  drawBrushUI();
}

// ================= RIGHT HAND =================
      function handleRightHand(hand) {
        let thumb = hand.keypoints;
        let index = hand.keypoints[8]; // Index finger tip
        let middle = hand.keypoints[12]; // Middle finger tip
        let ring = hand.keypoints[16]; // Ring finger tip
        let pinky = hand.keypoints[20]; // Pinky finger tip

        let fx = index.x;
        let fy = index.y;

          checkBrushHover(fx, fy);

          // ---- COLOR SELECTION ----
         let fingers = [index, middle, ring, pinky];

         for (let i = 0; i < fingers.length; i++) {
          let finger = fingers[i];
          let d = dist(finger.x, finger.y, thumb.x, thumb.y);

          if (d < 30) {
      selectedColor = colors[i];
      fill(colors[i]);
      noStroke();
      circle(finger.x, finger.y, 36);
    }
  }
}


// ================= LEFT HAND =================

function drawWithLeftHand(hand) {
  let index = hand.keypoints[8]; // Index finger tip
  let thumb = hand.keypoints[4]; // Thumb tip

  let x = (index.x + thumb.x) * 0.5;
  let y = (index.y + thumb.y) * 0.5;

  let d = dist(index.x, index.y, thumb.x, thumb.y);
  if (d < 22) {
    drawBrushStroke(x, y);
  } 
  
  px = x;
  py = y;
}

// ================= BRUSH STYLES =================

function drawBrushStroke(x, y){

  if (brushMode === 0){
    painting.nostroke();
    painting.fill(selectedColor);
    painting.ellipse(x, y,14,14);
  }

  else if(brushMode === 1){
    painting.noStroke();
    painting.fill(selectedColor, 130);}

    for (let i = 0; i<7; i++){
      let ox = random(-10,10);
      let oy = random(-10,10);
      painting.ellipse(x+ox, y+oy, 4,4);
    }
}

     if (brushMode === 2){
      painting.stroke(selectedColor);
      painting.strokeWeight(random(6, 14));
      painting.line(px, py, x, y);
    }

    //=================== UI =====================

      function drawBrushUI() {
      let x = width -80;
      let y = 100;
      let size = 50;
      
      for (let i = 0; i < 3; i++) {
        if (brushMode === i) fill(50,12,93,200);
        else fill(210,13,58,150);

        rect(x, y + i * 70, size, size, 10);

        fill(0);
        textAlign(CENTER, CENTER);
        textSize(14);
        text(i + 1, x + size/2, y + i * 70 + size/2);
      }
    }

    function checkBrushHover(fx, fy) {
      let bx = width - 80;
      let by = 100;
      let size = 50;

      for (let i = 0; i < 3; i++) {
         let yPos = by + i * 70;

        if (fx > bx && fx < bx + size &&
            fy > yPos && fy < yPos + size) {
          brushMode = i;
            }
          }   
        }
       




 

  function drawHeader() {
    push();
    textAlign(CENTER, CENTER);
    textSize(42);
    fill(270,100,100);
    stroke(0);
    strokeWeight(4);
    text("LIVING BRUSH🖌️", width / 2, 52);
    pop();
  }

  // ---- CLEAR CANVAS ON 'C' KEY PRESS ----

function keyPressed() {
  if (key === 'c' || key === 'C') {
    painting.clear();
  }
}

function drawClock() {
  push();
  fill(180,100,100);
  textSize(18);
  textFont('monospace');
  textAlign(RIGHT, CENTER);
  
  let hr = nf(hour(), 2);
  let min = nf(minute(), 2);
  let sec = nf(second(), 2);

  text( hr + ":" + min + ":" + sec, width - 12, height - 15);
  pop();
}










