(() => {
  'use strict';

  const SIZE = 1500;
  // Keep the same frame image used by the original site.
  const FRAME_SRC = 'https://raw.githubusercontent.com/mdramim9/Sheikh_Hasina9/main/frame.png';

  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const fileInput = document.getElementById('fileInput');
  const uploadBtn = document.getElementById('uploadBtn');
  const slider = document.getElementById('zoomSlider');
  const zoomIn = document.getElementById('zoomIn');
  const zoomOut = document.getElementById('zoomOut');
  const resetBtn = document.getElementById('resetBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const placeholder = document.getElementById('placeholder');
  const errorEl = document.getElementById('error');

  const frame = new Image();
  frame.crossOrigin = 'anonymous';
  let frameReady = false;
  let photo = null;
  let baseScale = 1;
  let zoom = 1;
  let offsetX = 0;
  let offsetY = 0;
  let pointer = null;

  // Smaller than 1 lets users zoom out farther than the old version.
  const MIN_ZOOM = 0.20;
  const MAX_ZOOM = 4;
  slider.min = String(MIN_ZOOM);
  slider.max = String(MAX_ZOOM);
  slider.step = '0.01';
  slider.value = '1';

  function showError(message) {
    if (!errorEl) return;
    errorEl.hidden = !message;
    errorEl.textContent = message || '';
  }

  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.fillStyle = '#075b49';
    ctx.fillRect(0, 0, SIZE, SIZE);

    if (photo) {
      const scale = baseScale * zoom;
      const w = photo.width * scale;
      const h = photo.height * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(photo, (SIZE - w) / 2 + offsetX, (SIZE - h) / 2 + offsetY, w, h);
    }

    if (frameReady) {
      ctx.drawImage(frame, 0, 0, SIZE, SIZE);
    }

    if (placeholder) placeholder.style.display = photo ? 'none' : 'grid';
    slider.disabled = !photo;
    zoomIn.disabled = !photo;
    zoomOut.disabled = !photo;
    resetBtn.disabled = !photo;
    downloadBtn.disabled = !photo;
  }

  frame.onload = () => {
    frameReady = true;
    draw();
  };
  frame.onerror = () => {
    showError('ফ্রেম লোড হচ্ছে না। ইন্টারনেট সংযোগ পরীক্ষা করুন।');
    draw();
  };
  frame.src = FRAME_SRC;

  function setZoom(value) {
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(value)));
    slider.value = String(zoom);
    draw();
  }

  function loadPhoto(file) {
    if (!file || !file.type.startsWith('image/')) {
      showError('অনুগ্রহ করে একটি ছবি নির্বাচন করুন।');
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      photo = image;
      // Preserve the original fit-to-frame starting position.
      baseScale = Math.max(SIZE / image.width, SIZE / image.height);
      zoom = 1;
      offsetX = 0;
      offsetY = 0;
      slider.value = '1';
      showError('');
      draw();
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      showError('ছবিটি খোলা যাচ্ছে না। অন্য ছবি নির্বাচন করুন।');
      URL.revokeObjectURL(url);
    };
    image.src = url;
  }

  uploadBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', event => loadPhoto(event.target.files[0]));
  slider.addEventListener('input', event => setZoom(event.target.value));
  zoomIn.addEventListener('click', () => setZoom(zoom + 0.1));
  zoomOut.addEventListener('click', () => setZoom(zoom - 0.1));

  resetBtn.addEventListener('click', () => {
    if (!photo) return;
    zoom = 1;
    offsetX = 0;
    offsetY = 0;
    slider.value = '1';
    showError('');
    draw();
  });

  downloadBtn.addEventListener('click', () => {
    if (!photo) return;
    try {
      const link = document.createElement('a');
      link.download = 'my-photo-frame.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      showError('ডাউনলোড করা যাচ্ছে না। ফ্রেম ছবির ঠিকানা বা CORS সমস্যা হতে পারে।');
    }
  });

  canvas.addEventListener('pointerdown', event => {
    if (!photo) return;
    pointer = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!pointer || !photo) return;
    const rect = canvas.getBoundingClientRect();
    offsetX += (event.clientX - pointer.x) * SIZE / rect.width;
    offsetY += (event.clientY - pointer.y) * SIZE / rect.height;
    pointer = { x: event.clientX, y: event.clientY };
    draw();
  });
  function stopDrag() { pointer = null; }
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  canvas.addEventListener('wheel', event => {
    if (!photo) return;
    event.preventDefault();
    setZoom(zoom + (event.deltaY < 0 ? 0.05 : -0.05));
  }, { passive: false });

  draw();
})();
