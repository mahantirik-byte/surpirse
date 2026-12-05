
const intro = document.getElementById("intro");
const reveal = document.getElementById("reveal");
const openBtn = document.getElementById("openBtn");
const replayBtn = document.getElementById("replayBtn");

const canvas = document.getElementById("painting");
const ctx = canvas.getContext("2d");

const photo = new Image();
photo.src = "assets/bts-oil-painting.jpg";

let animation = null;

function startPainting() {
  if (!photo.complete || !photo.naturalWidth) return;

  if (animation) {
    cancelAnimationFrame(animation);
  }

  const width = photo.naturalWidth;
  const height = photo.naturalHeight;

  canvas.width = width;
  canvas.height = height;

  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;

  const maskCtx = mask.getContext("2d");

  const strokes = [];

  // Create hundreds of brush strokes
  const columns = 55;
  const rows = 35;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      strokes.push({
        x: (x + Math.random()) * width / columns,
        y: (y + Math.random()) * height / rows,
        rx: width / columns * (0.5 + Math.random() * 0.5),
        ry: height / rows * (0.5 + Math.random() * 0.5),
        angle: Math.random() * Math.PI
      });
    }
  }

  // Start painting from the centre
  const cx = width / 2;
  const cy = height / 2;

  strokes.sort((a, b) => {
    const da = Math.hypot(a.x - cx, a.y - cy);
    const db = Math.hypot(b.x - cx, b.y - cy);
    return da - db;
  });

  ctx.fillStyle = "#10091b";
  ctx.fillRect(0, 0, width, height);

  let index = 0;
  const duration = 14000;
  const startTime = performance.now();

  function animate(time) {
    const progress = Math.min(
      (time - startTime) / duration,
      1
    );

    const target = Math.floor(
      progress * strokes.length
    );

    // Add new brush strokes to the mask
    while (index < target) {
      const s = strokes[index++];

      maskCtx.save();
      maskCtx.translate(s.x, s.y);
      maskCtx.rotate(s.angle);

      maskCtx.fillStyle = "white";
      maskCtx.beginPath();
      maskCtx.ellipse(
        0, 0, s.rx, s.ry, 0, 0, Math.PI * 2
      );
      maskCtx.fill();

      maskCtx.restore();
    }

    // Show only the painted parts
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#10091b";
    ctx.fillRect(0, 0, width, height);

    ctx.drawImage(photo, 0, 0, width, height);

    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(mask, 0, 0);

    ctx.globalCompositeOperation = "source-over";

    if (progress < 1) {
      animation = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(photo, 0, 0, width, height);
      animation = null;
    }
  }

  animation = requestAnimationFrame(animate);
}

// Open the surprise
openBtn.addEventListener("click", () => {
  intro.style.display = "none";
  reveal.classList.add("show");

  if (photo.complete && photo.naturalWidth) {
    startPainting();
  }
});

// Replay animation
replayBtn.addEventListener("click", () => {
  startPainting();
});

// Load image
photo.addEventListener("error", () => {
  alert("Image not found! Check the assets folder.");
});
