/* =========================================================
   KUTAR SHOP — Realistic Polished Translucent Cabochon 3D
   Inspired by real glossy agate cabochons held to light:
   - Smooth plump domed oval-teardrop cabochon geometry
   - Mirror-like curved studio softbox window reflection
   - Ray-shifted internal parallax refraction (wispy natural
     inclusions float DEEP INSIDE the translucent gem!)
   - Smooth automatic & scroll-linked color cycling on each
     rotation: Red (Carnelian) → Green (Jade/Emerald) → Purple (Amethyst)
   ========================================================= */

(function () {
  const container = document.getElementById("agateCanvasWrap");
  if (!container || typeof THREE === "undefined") return;

  // Ordered exactly as requested: Red, Green, Purple
  const COLORS = [
    {
      key: "red",
      name: "عقیق قرمز و کهربایی",
      sub: "شفافیت عمیق شجری با بازتاب شیشه‌ای صیقلی",
      body: new THREE.Color("#2b0603"),
      deep: new THREE.Color("#8f1d0b"),
      glow: new THREE.Color("#ff7b1c"),
      core: new THREE.Color("#ffcf70"),
      aura: "rgba(217, 68, 28, 0.30)"
    },
    {
      key: "green",
      name: "عقیق سبز زمردی",
      sub: "درخشش نیمه‌شفاف یشم و عمق بلورین سبز",
      body: new THREE.Color("#031f16"),
      deep: new THREE.Color("#0c6b47"),
      glow: new THREE.Color("#22d38a"),
      core: new THREE.Color("#b6ffdc"),
      aura: "rgba(16, 185, 129, 0.28)"
    },
    {
      key: "purple",
      name: "عقیق بنفش آمیتیست",
      sub: "شفافیت یاسی و بنفش عمیق زیر نور پس‌زمینه",
      body: new THREE.Color("#16072b"),
      deep: new THREE.Color("#5b21b6"),
      glow: new THREE.Color("#b56bff"),
      core: new THREE.Color("#f0d9ff"),
      aura: "rgba(139, 92, 246, 0.34)"
    }
  ];

  // Current smooth blended color state
  const curBody = COLORS[0].body.clone();
  const curDeep = COLORS[0].deep.clone();
  const curGlow = COLORS[0].glow.clone();
  const curCore = COLORS[0].core.clone();
  let lastReportedIdx = -1;
  let manualLockKey = null;
  let manualLockTimer = 0;

  // Scene & Camera
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    32,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.1,
    100
  );
  camera.position.set(0, 0, 5.2);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  container.appendChild(renderer.domElement);

  // Smooth plump teardrop/oval cabochon geometry (like a real polished agate!)
  function createCabochonGeometry() {
    const geo = new THREE.SphereGeometry(1.0, 96, 72);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Elongated smooth oval with slight organic teardrop taper (matching user's photo!)
      const taper = 1.0 - 0.14 * x; // slightly wider on one side, gently tapered on the other
      x *= 1.48;
      y *= 1.02 * taper;
      // Plump smooth cabochon dome on front, softly rounded cushion on back
      z *= z >= 0 ? 0.62 : 0.42;

      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  const uniforms = {
    uBody: { value: curBody },
    uDeep: { value: curDeep },
    uGlow: { value: curGlow },
    uCore: { value: curCore },
    uBackLight: { value: new THREE.Vector3(-0.6, 0.2, -2.5) },
    uTime: { value: 0.0 }
  };

  const vertexShader = `
    varying vec3 vNormalWorld;
    varying vec3 vPosWorld;
    varying vec3 vPosLocal;
    varying vec3 vViewDir;

    void main() {
      vPosLocal = position;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vPosWorld = wp.xyz;
      vNormalWorld = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  // Physically-inspired translucent cabochon GLSL shader
  // Features internal parallax depth, wispy organic moss/plume inclusions,
  // crisp curved softbox window reflection, and rich glass Fresnel edge.
  const fragmentShader = `
    uniform vec3 uBody;
    uniform vec3 uDeep;
    uniform vec3 uGlow;
    uniform vec3 uCore;
    uniform vec3 uBackLight;
    uniform float uTime;

    varying vec3 vNormalWorld;
    varying vec3 vPosWorld;
    varying vec3 vPosLocal;
    varying vec3 vViewDir;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = p * 2.03 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 N = normalize(vNormalWorld);
      vec3 V = normalize(vViewDir);
      vec3 R = reflect(-V, N);

      float ndotv = clamp(dot(N, V), 0.0, 1.0);
      // Thick glassy Fresnel reflection (strongest along curved outer rim)
      float fresnel = pow(1.0 - ndotv, 3.2);

      // --- INTERNAL PARALLAX REFRACTION ---
      // Refract the view ray inside the gem to sample wispy natural inclusions deep inside!
      vec3 refr = refract(-V, N, 1.0 / 1.54);
      vec2 deepUv1 = vPosLocal.xy * 1.15 + refr.xy * 0.42;
      vec2 deepUv2 = vPosLocal.xy * 2.25 + refr.xy * 0.78;

      // Soft natural plume / fortification veil inside the translucent agate
      float swirl = fbm(deepUv1 + vec2(0.4, -0.2));
      float wisps = fbm(deepUv2 * 1.3 + swirl * 1.6);
      float bands = smoothstep(0.35, 0.78, sin((deepUv1.x * 2.8 + swirl * 3.4) * 1.7) * 0.5 + 0.5);
      // Localized glowing inclusion patch (like the bright translucent amber pocket in the photo!)
      float pocketDist = length((vPosLocal.xy + refr.xy * 0.28) - vec2(-0.32, -0.04));
      float pocket = exp(-pocketDist * pocketDist * 3.2) * (0.55 + 0.65 * wisps);

      // Subsurface backlight passing through the gem core
      vec3 Lback = normalize(uBackLight - vPosWorld);
      vec3 scatter = normalize(Lback + N * 0.35);
      float transmission = pow(clamp(dot(V, -scatter), 0.0, 1.0), 2.1);

      // Thinner glass toward center edges lets rich glowing color pass through
      float depthFactor = pow(ndotv, 0.75);
      vec3 gemColor = mix(uBody, uDeep, depthFactor * 0.85 + bands * 0.22);

      // Internal golden/luminous plume pockets
      gemColor = mix(gemColor, uGlow, clamp(pocket * 0.95 + transmission * depthFactor * 0.72, 0.0, 1.0));
      gemColor += uCore * pow(pocket, 2.2) * 0.95;

      // Subtle dark shadowy organic veil on the opposite side for true 3D depth
      float veilMask = smoothstep(0.42, 0.85, fbm(deepUv1 * 2.4 - 0.8));
      gemColor *= 1.0 - veilMask * 0.26;

      // --- MIRROR STUDIO SOFTBOX WINDOW REFLECTION (Signature realism from photo!) ---
      float winY = smoothstep(0.26, 0.31, R.y) * (1.0 - smoothstep(0.56, 0.61, R.y));
      float winX = smoothstep(-0.36, -0.30, R.x) * (1.0 - smoothstep(0.32, 0.38, R.x));
      float softbox = winY * winX;

      // Secondary crisp studio specular point + subtle lower curved bounce
      vec3 Lkey = normalize(vec3(1.2, 2.8, 3.0));
      float specTight = pow(max(dot(N, normalize(Lkey + V)), 0.0), 220.0) * 1.1;
      float bottomRim = smoothstep(-0.62, -0.45, R.y) * (1.0 - smoothstep(-0.32, -0.22, R.y)) * 0.28;

      // Combine glossy mirror surface over deep translucent interior
      vec3 envTint = mix(uGlow, vec3(1.0), 0.78);
      vec3 finalColor = gemColor;
      // Glassy outer edge reflection
      finalColor += mix(uGlow, vec3(0.96, 0.97, 1.0), 0.62) * fresnel * 0.92;
      // Mirror-sharp softbox window reflection (gives instant glass-polished realism!)
      finalColor = mix(finalColor, vec3(1.0, 0.99, 0.97), softbox * 0.88);
      finalColor += vec3(1.0) * specTight;
      finalColor += envTint * bottomRim * (0.4 + fresnel);

      gl_FragColor = vec4(finalColor, 0.96);
    }
  `;

  const cabGeo = createCabochonGeometry();
  const cabMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true
  });

  const gemGroup = new THREE.Group();
  const gemMesh = new THREE.Mesh(cabGeo, cabMat);
  gemGroup.add(gemMesh);
  scene.add(gemGroup);

  // Soft volumetric backlight glow behind the polished gem
  const haloCanvas = document.createElement("canvas");
  haloCanvas.width = haloCanvas.height = 256;
  const hCtx = haloCanvas.getContext("2d");
  const grad = hCtx.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,255,255,0.85)");
  grad.addColorStop(0.32, "rgba(255,255,255,0.34)");
  grad.addColorStop(0.68, "rgba(255,255,255,0.08)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  hCtx.fillStyle = grad;
  hCtx.fillRect(0, 0, 256, 256);

  const haloMat = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(haloCanvas),
    color: COLORS[0].glow.clone(),
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const backlightHalo = new THREE.Sprite(haloMat);
  backlightHalo.scale.set(5.2, 4.2, 1);
  backlightHalo.position.set(-0.4, 0.05, -1.6);
  scene.add(backlightHalo);

  // Pointer + Scroll + Direct Drag
  let pointerX = 0, pointerY = 0;
  let scrollProgress = 0;
  let dragging = false, dragLastX = 0, dragLastY = 0, dragOffsetY = 0, dragOffsetX = 0;

  window.addEventListener("mousemove", (e) => {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  renderer.domElement.addEventListener("pointerdown", (e) => {
    dragging = true;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
  });
  window.addEventListener("pointerup", () => { dragging = false; });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    dragOffsetY += (e.clientX - dragLastX) * 0.009;
    dragOffsetX += (e.clientY - dragLastY) * 0.006;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
  });

  function updateScroll() {
    const heroStage = document.getElementById("agateStage");
    if (!heroStage) return;
    const maxRange = Math.max(1, heroStage.offsetHeight - window.innerHeight * 0.15);
    const rect = heroStage.getBoundingClientRect();
    scrollProgress = Math.max(0, Math.min(1, -rect.top / maxRange));

    const degEl = document.getElementById("hudAngle");
    const lightEl = document.getElementById("hudLight");
    if (degEl) degEl.textContent = Math.round(scrollProgress * 360) + "°";
    if (lightEl) lightEl.textContent = Math.round(70 + Math.sin(scrollProgress * Math.PI) * 30) + "%";
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  function syncUI(idx) {
    if (idx === lastReportedIdx) return;
    lastReportedIdx = idx;
    const c = COLORS[idx];
    document.documentElement.style.setProperty("--stage-aura", c.aura);
  }

  // Manual click lets the user jump to Red / Green / Purple instantly
  window.setAgatePreset = function (key) {
    const idx = COLORS.findIndex((c) => c.key === key);
    if (idx < 0) return;
    manualLockKey = key;
    manualLockTimer = 6.0; // holds manual pick for 6s before resuming gentle cycle
    syncUI(idx);
  };

  function getResponsiveScale() {
    const w = container.clientWidth || window.innerWidth;
    if (w < 430) return { scale: 0.54, baseZ: 7.1 };
    if (w < 640) return { scale: 0.62, baseZ: 6.6 };
    if (w < 960) return { scale: 0.78, baseZ: 5.8 };
    return { scale: 1.0, baseZ: 5.15 };
  }

  let responsive = getResponsiveScale();
  gemGroup.scale.setScalar(responsive.scale);
  backlightHalo.scale.set(5.2 * responsive.scale, 4.2 * responsive.scale, 1);

  function handleResize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    responsive = getResponsiveScale();
    gemGroup.scale.setScalar(responsive.scale);
    backlightHalo.scale.set(5.2 * responsive.scale, 4.2 * responsive.scale, 1);
  }
  window.addEventListener("resize", handleResize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.getElapsedTime();
    uniforms.uTime.value = t;

    // Gentle continuous rotation + full scroll-linked 3D rotation
    const continuousRot = t * 0.42;
    const targetRotY = continuousRot + scrollProgress * Math.PI * 2.4 + pointerX * 0.35 + dragOffsetY;
    const targetRotX = 0.14 + Math.sin(t * 0.55) * 0.10 + Math.sin(scrollProgress * Math.PI * 2) * 0.25 + pointerY * 0.22 + dragOffsetX;

    gemGroup.rotation.y += (targetRotY - gemGroup.rotation.y) * 0.06;
    gemGroup.rotation.x += (targetRotX - gemGroup.rotation.x) * 0.06;
    gemGroup.rotation.z = Math.sin(t * 0.45) * 0.05;
    gemGroup.position.y = Math.sin(t * 0.75) * 0.07;

    // Camera subtle breathing / scroll zoom
    const targetZ = responsive.baseZ - Math.sin(scrollProgress * Math.PI) * (responsive.scale * 0.75);
    camera.position.z += (targetZ - camera.position.z) * 0.05;

    // Determine target color: EVERY HALF/FULL ROTATION cycles Red -> Green -> Purple!
    let targetIdx;
    if (manualLockTimer > 0 && manualLockKey) {
      manualLockTimer -= dt;
      targetIdx = COLORS.findIndex((c) => c.key === manualLockKey);
    } else {
      manualLockKey = null;
      // Smoothly map total rotation angle (mod 3 turns) to Red(0) -> Green(1) -> Purple(2)
      const turnPhase = Math.abs(gemGroup.rotation.y / (Math.PI * 1.15));
      targetIdx = Math.floor(turnPhase) % COLORS.length;
    }

    const tc = COLORS[targetIdx];
    const blend = 1.0 - Math.exp(-dt * 2.4);
    curBody.lerp(tc.body, blend);
    curDeep.lerp(tc.deep, blend);
    curGlow.lerp(tc.glow, blend);
    curCore.lerp(tc.core, blend);
    haloMat.color.lerp(tc.glow, blend);
    syncUI(targetIdx);

    // Move backlight gently behind the gem to showcase internal clarity & pockets
    const lx = Math.sin(t * 0.55) * 1.15 - 0.35 + pointerX * 0.5;
    const ly = Math.cos(t * 0.4) * 0.45 - pointerY * 0.4;
    uniforms.uBackLight.value.set(lx, ly, -2.4);
    backlightHalo.position.set(lx * 0.55, ly * 0.55, -1.65);

    renderer.render(scene, camera);
  }
  animate();
})();
