(function(){
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var word = document.getElementById('word'), words = ['Student','Coder','Learner'], i = 0;
  if (!still) setInterval(function(){
    word.classList.add('out');
    setTimeout(function(){ i = (i+1)%words.length; word.textContent = words[i]; word.classList.remove('out'); }, 300);
  }, 2400);

  var stage = document.getElementById('stage'), fallback = document.getElementById('fallback');
  var renderer;
  try { renderer = new THREE.WebGLRenderer({antialias:true, alpha:true}); }
  catch (e) { fallback.textContent = 'The 3D character needs a newer browser'; return; }
  fallback.remove();
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2));
  stage.appendChild(renderer.domElement);

  var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30,1,.1,100);
  camera.position.set(0,.1,10);
  scene.add(new THREE.HemisphereLight(0xffffff,0x223044,.75));
  function light(color,power,x,y,z){ var l = new THREE.DirectionalLight(color,power); l.position.set(x,y,z); scene.add(l); }
  light(0xffffff,.55,2,3,5); light(0xf472b6,.9,5,2,-2); light(0x5eead4,.9,-5,0,-2);

  function mat(c,r){ return new THREE.MeshStandardMaterial({color:c, roughness:r===undefined?.65:r}); }
  var skin = mat(0xb57a55), lip = mat(0x8a4a42), hair = mat(0x17110f,.75), tee = mat(0xc9b393,.95), white = mat(0xffffff,.3), dark = mat(0x1b100d,.35);
  var shirt = mat(0x59603f,.85), seam = mat(0x3d422c,.8), snap = mat(0xaab0b4,.3);
  function add(parent,geo,m,x,y,z,sx,sy,sz){
    var o = new THREE.Mesh(geo,m); o.position.set(x,y,z); o.scale.set(sx||1,sy||1,sz||1); parent.add(o); return o;
  }
  var ball = new THREE.SphereGeometry(1,48,32), curl = new THREE.SphereGeometry(1,16,12);
  var character = new THREE.Group(); scene.add(character);
  add(character,ball,shirt,0,-2.9,0,2.1,1.6,1.1);
  add(character,new THREE.CylinderGeometry(.42,.48,.9,32),skin,0,-1.15,0);
  var collarMat = mat(0x59603f,.85); collarMat.side = THREE.DoubleSide;
  add(character,new THREE.CylinderGeometry(.55,.78,.52,40,1,true,.3,Math.PI*2-.6),collarMat,0,-1.3,0);
  var zip = add(character,new THREE.BoxGeometry(.07,.95,.05),seam,0,-1.95,.91); zip.rotation.x = -.33;
  add(character,ball,snap,.1,-1.6,.75,.07,.07,.05);
  add(character,ball,snap,.1,-2.15,1.02,.07,.07,.05);
  var head = new THREE.Group(); head.position.y = .15; character.add(head);
  add(head,ball,skin,0,0,0,1.18,1.36,1.08);
  var sides = add(head,new THREE.SphereGeometry(1,48,32,0,Math.PI*2,0,Math.PI*.5),mat(0x2b1d18,1),0,.04,-.08,1.21,1.38,1.08); sides.rotation.x = -.45;
  // curls: heavy on top and fringe, matching short sides
  for (var n = 0; n < 420; n++) {
    var y = 1 - (n+.5)/420*1.1, ring = Math.sqrt(1-y*y), a = n*2.39996;
    var x = Math.cos(a)*ring, z = Math.sin(a)*ring;
    var limit = z > .25 ? .6 : (Math.abs(x) > .75 ? .52 : .15);
    if (y < limit) continue;
    var r = .15 + (n%5)*.014 + (y > .8 ? .05 : 0);
    add(head,curl,hair,x*1.2,y*1.42+.04,z*1.1,r,r*.85,r);
  }
  var loop = new THREE.TorusGeometry(.17,.035,8,20,Math.PI*1.4);
  for (var m = 0; m < 46; m++) {
    var az = m*2.39996, up = .72 + (m%7)*.045, rr = Math.sqrt(Math.max(0,1-up*up));
    var lx = Math.cos(az)*rr, lz = Math.sin(az)*rr;
    var o = add(head,loop,hair,lx*1.33,up*1.6+.05,lz*1.2+.08);
    o.rotation.set((m%5)*.7, az, (m%3)*1.1);
  }
  var lensMat = new THREE.MeshStandardMaterial({color:0x07080a, metalness:.7, roughness:.18, side:THREE.DoubleSide});
  add(head,new THREE.CylinderGeometry(1,1,.44,48,1,true,-1.1,2.2),lensMat,0,.1,0,1.25,1,1.25);
  add(head,new THREE.CylinderGeometry(1,1,.06,48,1,true,-1.15,2.3),dark,0,.33,0,1.27,1,1.27).material.side = THREE.DoubleSide;
  [-1,1].forEach(function(s){ add(head,new THREE.BoxGeometry(.07,.09,.62),dark,s*1.19,.18,.28); });
  var eyes = [];
  [-1,1].forEach(function(s){
    add(head,ball,skin,s*1.18,-.08,0,.19,.32,.17);
    add(head,ball,white,s*.4,.08,.97,.2,.12,.11);
    var pupil = add(head,ball,dark,s*.4,.08,1.07,.09,.095,.05); pupil.userData.x = s*.4; eyes.push(pupil);
    var brow = add(head,ball,hair,s*.42,.34,1.02,.27,.055,.08); brow.rotation.z = -s*.07;
    var tache = add(head,ball,mat(0x3a241c,.9),s*.13,-.43,1.045,.16,.028,.04); tache.rotation.z = -s*.18;
  });
  add(head,ball,skin,0,-.18,1.07,.17,.23,.18);
  var mouth = add(head,new THREE.CircleGeometry(.32,32,Math.PI,Math.PI),lip,0,-.55,1.035,1,.72,1); mouth.rotation.x = .38;
  var teeth = add(head,new THREE.PlaneGeometry(.46,.09),white,0,-.6,1.035); teeth.rotation.x = .38;

  function size(){
    var w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w,h); camera.aspect = w/h;
    camera.position.z = Math.max(10, 7.6/camera.aspect);
    camera.updateProjectionMatrix(); renderer.render(scene,camera);
  }
  addEventListener('resize',size); size();

  var tx = 0, ty = 0;
  function look(e){
    var r = stage.getBoundingClientRect();
    tx = Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width/2)));
    ty = Math.max(-1,Math.min(1,(e.clientY-r.top-r.height*.4)/(r.height/2)));
  }
  addEventListener('pointermove',look); addEventListener('pointerdown',look);

  var introAt = null;
  window.playIntro = function(){ introAt = performance.now(); };

  function frame(t){
    if (introAt !== null) {
      var k = Math.max(0, Math.min(1,(t-introAt)/1400)), e = 1-Math.pow(1-k,3);
      character.rotation.y = (1-e)*Math.PI*2;
      character.scale.setScalar(.3+.7*e);
      if (k === 1) introAt = null;
    }
    head.rotation.y += (tx*.5 - head.rotation.y)*.08;
    head.rotation.x += (ty*.25 - head.rotation.x)*.08;
    eyes.forEach(function(p){ p.position.x = p.userData.x + tx*.06; p.position.y = .1 - ty*.04; });
    if (!still) character.position.y = Math.sin(t/900)*.06;
    renderer.render(scene,camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
(function(){
  var cover = document.querySelector('.cover'), btn = document.querySelector('.enter'), wipe = document.getElementById('wipe'),
      letters = document.getElementById('letters'), main = document.querySelector('main'), busy = false;
  document.documentElement.classList.add('locked'); main.inert = true;
  Array.from("Let's go!").forEach(function(c){ var x = document.createElement('span'); x.textContent = c; letters.appendChild(x); });
  function open(){ cover.hidden = true; main.inert = false; document.documentElement.classList.remove('locked'); scrollTo({top:0,behavior:'instant'}); }
  btn.addEventListener('click', function(ev){
    ev.preventDefault();
    if (busy) return; busy = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !wipe.animate) { open(); return; }
    var r = btn.getBoundingClientRect(), from = (r.left+r.width/2)+'px '+(r.top+r.height/2)+'px';
    wipe.hidden = false;
    Array.from(letters.children).forEach(function(x,i){
      x.animate([{transform:'translateY(60px) rotate(20deg)',opacity:0},{transform:'none',opacity:1}],
        {duration:450,delay:350+i*55,easing:'cubic-bezier(.2,1.6,.4,1)',fill:'backwards'});
    });
    wipe.animate([{clipPath:'circle(0% at '+from+')'},{clipPath:'circle(150% at '+from+')'}],
      {duration:650,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'}).onfinish = function(){
      open();
      setTimeout(function(){
        if (window.playIntro) window.playIntro();
        wipe.animate([{clipPath:'circle(150% at 50% 50%)'},{clipPath:'circle(0% at 50% 50%)'}],
          {duration:800,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'}).onfinish = function(){ wipe.hidden = true; };
        document.querySelectorAll('nav,.name,.role').forEach(function(el,i){
          el.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],
            {duration:700,delay:500+i*140,easing:'ease-out',fill:'backwards'});
        });
      }, 800);
    };
  });
})();
