(() => {
  'use strict';
  const SIZE = 1500;
  // মূল সাইটের একই ফ্রেম ইমেজ। চাইলে নিজের frame.png দিয়ে এই URL বদলে দিন।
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
  let frameReady = false, photo = null, baseScale = 1, zoom = 1, offsetX = 0, offsetY = 0;

  function showError(msg){ errorEl.textContent=msg; errorEl.hidden=false; }
  function draw(){
    ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,SIZE,SIZE);
    if(photo){
      const s=baseScale*zoom, w=photo.width*s, h=photo.height*s;
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(photo,SIZE/2+offsetX-w/2,SIZE/2+offsetY-h/2,w,h);
    }
    if(frameReady) ctx.drawImage(frame,0,0,SIZE,SIZE);
  }
  frame.onload=()=>{frameReady=true;draw();};
  frame.onerror=()=>showError('ফ্রেম লোড হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।');
  frame.crossOrigin='anonymous';
  frame.src=FRAME_SRC;

  function clampOffset(){
    if(!photo)return;
    const s=baseScale*zoom;
    const maxX=Math.max(0,(photo.width*s-SIZE)/2);
    const maxY=Math.max(0,(photo.height*s-SIZE)/2);
    offsetX=Math.min(maxX,Math.max(-maxX,offsetX));
    offsetY=Math.min(maxY,Math.max(-maxY,offsetY));
  }
  function setZoom(z){
    zoom=Math.min(+slider.max,Math.max(+slider.min,z));
    slider.value=zoom; clampOffset(); draw();
  }
  function loadFile(file){
    if(!file||!file.type.startsWith('image/')){showError('দয়া করে একটি ছবি নির্বাচন করুন।');return;}
    errorEl.hidden=true;
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{
      photo=img; baseScale=Math.max(SIZE/img.width,SIZE/img.height);
      offsetX=0;offsetY=0;zoom=1;slider.value=1;
      slider.disabled=false;resetBtn.disabled=false;downloadBtn.disabled=false;
      zoomIn.disabled=false;zoomOut.disabled=false;placeholder.style.display='none';
      draw();URL.revokeObjectURL(url);
    };
    img.onerror=()=>{showError('ছবিটি লোড করা যায়নি।');URL.revokeObjectURL(url);};
    img.src=url;
  }
  uploadBtn.addEventListener('click',()=>fileInput.click());
  fileInput.addEventListener('change',()=>loadFile(fileInput.files[0]));
  slider.addEventListener('input',()=>setZoom(parseFloat(slider.value)));
  zoomIn.addEventListener('click',()=>photo&&setZoom(zoom+0.15));
  zoomOut.addEventListener('click',()=>photo&&setZoom(zoom-0.15));
  resetBtn.addEventListener('click',()=>{offsetX=0;offsetY=0;setZoom(1);});
  canvas.addEventListener('wheel',e=>{
    if(!photo)return;e.preventDefault();setZoom(zoom+(e.deltaY<0?0.08:-0.08));
  },{passive:false});

  const pointers=new Map(); let lastDist=0;
  const toCanvasScale=()=>SIZE/canvas.getBoundingClientRect().width;
  canvas.addEventListener('pointerdown',e=>{
    if(!photo)return;canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.classList.add('dragging');
    if(pointers.size===2){const [a,b]=[...pointers.values()];lastDist=Math.hypot(a.x-b.x,a.y-b.y);}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    const prev=pointers.get(e.pointerId),cur={x:e.clientX,y:e.clientY};
    pointers.set(e.pointerId,cur);
    if(pointers.size===1){
      const k=toCanvasScale();offsetX+=(cur.x-prev.x)*k;offsetY+=(cur.y-prev.y)*k;
      clampOffset();draw();
    }else if(pointers.size===2){
      const [a,b]=[...pointers.values()],dist=Math.hypot(a.x-b.x,a.y-b.y);
      if(lastDist)setZoom(zoom*(dist/lastDist));lastDist=dist;
    }
  });
  function endPointer(e){pointers.delete(e.pointerId);lastDist=0;if(!pointers.size)canvas.classList.remove('dragging');}
  canvas.addEventListener('pointerup',endPointer);
  canvas.addEventListener('pointercancel',endPointer);

  downloadBtn.addEventListener('click',()=>{
    if(!frameReady){showError('ফ্রেম লোড হওয়া পর্যন্ত অপেক্ষা করুন।');return;}
    canvas.toBlob(blob=>{
      if(!blob){showError('ডাউনলোড করা যায়নি।');return;}
      const a=document.createElement('a'),url=URL.createObjectURL(blob);
      a.href=url;a.download='photo-frame.png';document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    },'image/png');
  });
  draw();
})();
