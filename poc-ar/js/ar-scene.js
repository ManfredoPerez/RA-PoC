/**
 * ar-scene.js
 * Lógica común para los visores AR.
 * Cada página HTML llama a startARScene({ markerImage, markerKey, modelUrl, title }).
 *
 * Flujo:
 *   1. Compila la imagen marker en .mind (en el browser, primera vez ~10s)
 *      Cachea el resultado en localStorage como base64 para uso futuro.
 *   2. Inicia MindAR con ese .mind compilado.
 *   3. Carga el .glb con Three.js GLTFLoader (con MeshoptDecoder + KTX2 si aplica).
 *   4. Ancla el modelo al marker detectado.
 *   5. Soporta gestos: drag para rotar, pinch para escalar.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const $ = (sel) => document.querySelector(sel);

const ui = {
  loader: $('#loader'),
  loaderText: $('#loader-text'),
  loaderProgress: $('#loader-progress'),
  status: $('#status'),
  error: $('#error'),
  errorText: $('#error-text'),
  errorRetry: $('#error-retry'),
  arContainer: $('#ar-container'),
  resetBtn: $('#reset-btn'),
};

function setLoader(text, progress = '') {
  if (ui.loaderText) ui.loaderText.textContent = text;
  if (ui.loaderProgress) ui.loaderProgress.textContent = progress;
}

function hideLoader() {
  ui.loader?.classList.add('hidden');
  setTimeout(() => ui.loader?.remove(), 400);
}

function setStatus(text) {
  if (!ui.status) return;
  if (text) {
    ui.status.textContent = text;
    ui.status.classList.remove('hidden');
  } else {
    ui.status.classList.add('hidden');
  }
}

function showError(message) {
  ui.loader?.classList.add('hidden');
  ui.errorText.textContent = message;
  ui.error.style.display = 'flex';
}

/* ==========================================================
 * IndexedDB helpers for caching
 * ========================================================== */
const DB_NAME = 'MindAR_Cache';
const STORE_NAME = 'markers';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e) => {
      e.target.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getFromCache(key) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn('Error accediendo a IndexedDB (get):', e);
    return null;
  }
}

async function saveToCache(key, buffer) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(buffer, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn('Error guardando en IndexedDB:', e);
  }
}

/* ==========================================================
 * Marker compilation: image → .mind, cached in IndexedDB
 * ========================================================== */
async function loadOrCompileMarker(imageUrls, cacheKey) {
  // Limpiar posible caché vieja en localStorage para liberar espacio
  localStorage.removeItem(cacheKey);

  const cachedBuffer = await getFromCache(cacheKey);
  if (cachedBuffer) {
    setLoader('Cargando marcador desde caché...');
    return cachedBuffer;
  }

  setLoader('Preparando marcador...', 'Esto solo pasa la primera vez (10-20 seg)');

  // Cargar las imágenes
  const isMulti = Array.isArray(imageUrls);
  const urls = isMulti ? imageUrls : [imageUrls];

  const imgs = [];
  for (const url of urls) {
    imgs.push(await loadImage(url));
  }

  // Compilar usando el Compiler de MindAR
  const compiler = new window.MINDAR.IMAGE.Compiler();
  await compiler.compileImageTargets(imgs, (progress) => {
    setLoader('Preparando marcador...', `${Math.round(progress)}%`);
  });

  const exportedBuffer = await compiler.exportData();

  // Guardar buffer binario en cache sin convertir
  await saveToCache(cacheKey, exportedBuffer);

  return exportedBuffer;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen marker'));
    img.src = src;
  });
}

/* ==========================================================
 * Three.js model loading
 * ========================================================== */
async function loadModel(url) {
  setLoader('Descargando modelo 3D...');
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf) => resolve(gltf),
      (xhr) => {
        if (xhr.lengthComputable) {
          const pct = Math.round((xhr.loaded / xhr.total) * 100);
          setLoader('Descargando modelo 3D...', `${pct}%`);
        }
      },
      (err) => reject(err),
    );
  });
}

/* ==========================================================
 * Main entry point
 * ========================================================== */
async function waitForMindAR(timeoutMs = 15000) {
  const start = Date.now();
  while (!window.MINDAR?.IMAGE?.MindARThree || !window.MINDAR?.IMAGE?.Compiler) {
    if (Date.now() - start > timeoutMs) {
      throw new Error('MindAR no se cargó. Revisá tu conexión a internet o probá refrescar.');
    }
    await new Promise(r => setTimeout(r, 100));
  }
}

export async function startARScene({ markerImage, markerKey, modelUrl, title, modelScale = 1, modelOffsetY = 0 }) {
  if (title) document.title = title;

  ui.errorRetry.addEventListener('click', () => location.reload());

  try {
    // 0. Esperar a que MindAR esté disponible
    setLoader('Cargando librerías...');
    await waitForMindAR();

    // 1. Marker compilation
    const markerBuffer = await loadOrCompileMarker(markerImage, markerKey);
    const markerBlob = new Blob([markerBuffer]);
    const markerObjectUrl = URL.createObjectURL(markerBlob);

    // 2. Init MindAR
    setLoader('Iniciando cámara...');
    const mindarThree = new window.MINDAR.IMAGE.MindARThree({
      container: ui.arContainer,
      imageTargetSrc: markerObjectUrl,
      uiLoading: 'no',
      uiScanning: 'no',
      uiError: 'no',
    });

    const { renderer, scene, camera } = mindarThree;

    // 3. Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(1, 2, 1);
    scene.add(dirLight);

    // 4. Configurar Modelos y Anchors
    const isMulti = Array.isArray(modelUrl);
    const modelUrls = isMulti ? modelUrl : [modelUrl];
    const scales = isMulti ? modelScale : [modelScale];
    const offsets = isMulti ? modelOffsetY : [modelOffsetY];

    const wrappers = [];
    const anchors = [];

    for (let i = 0; i < modelUrls.length; i++) {
      const anchor = mindarThree.addAnchor(i);
      anchors.push(anchor);

      const gltf = await loadModel(modelUrls[i]);
      const model = gltf.scene;

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const targetSize = 1.0 * (scales[i] || 1);
      const fitScale = targetSize / maxDim;

      model.position.sub(center.multiplyScalar(fitScale));
      model.position.y += (offsets[i] || 0);
      model.scale.setScalar(fitScale);

      const wrapper = new THREE.Group();
      wrapper.add(model);

      // Efecto WOW: Animación de entrada
      wrapper.scale.setScalar(0.001); // Oculto inicial
      wrapper.userData = {
        targetScale: 1,
        currentScale: 0.001,
        animatingIn: false
      };

      anchor.group.add(wrapper);
      wrappers.push(wrapper);

      anchor.onTargetFound = () => {
        setStatus('¡Detectado! Tocá y arrastrá para rotar');
        setTimeout(() => setStatus(''), 2500);
        wrapper.userData.animatingIn = true;
        // Actualizar UI si estamos en modo exploración (informar qué se encontró)
        if (window.onTargetFoundUI) window.onTargetFoundUI(i);
      };
      anchor.onTargetLost = () => {
        setStatus('Buscando marcador...');
        wrapper.scale.setScalar(0.001);
        wrapper.userData.currentScale = 0.001;
        wrapper.userData.animatingIn = false;
      };
    }

    // 6. Touch gestures
    setupGestures(wrappers, ui.arContainer, anchors);

    // 7. Reset button
    ui.resetBtn?.addEventListener('click', () => {
      wrappers.forEach(w => {
        w.rotation.set(0, 0, 0);
        w.userData.targetScale = 1;
        if (w.parent.visible) {
          w.scale.setScalar(1);
          w.userData.currentScale = 1;
        }
      });
    });

    // 8. Start the AR
    await mindarThree.start();
    setStatus('Apuntá la cámara a las páginas del libro');
    hideLoader();

    // 9. Render loop
    let lastTime = performance.now();
    renderer.setAnimationLoop(() => {
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      for (let i = 0; i < anchors.length; i++) {
        const anchor = anchors[i];
        const wrapper = wrappers[i];

        if (anchor.group.visible) {
          // Animación elástica de entrada
          if (wrapper.userData.animatingIn) {
            // Suavizado elástico simple (Lerp)
            wrapper.userData.currentScale += (wrapper.userData.targetScale - wrapper.userData.currentScale) * 8 * dt;
            wrapper.scale.setScalar(wrapper.userData.currentScale);

            if (Math.abs(wrapper.userData.targetScale - wrapper.userData.currentScale) < 0.01) {
              wrapper.scale.setScalar(wrapper.userData.targetScale);
              wrapper.userData.currentScale = wrapper.userData.targetScale;
              wrapper.userData.animatingIn = false;
            }
          }

          // Auto-rotación si no hay touch
          if (!gestureState.touching) {
            wrapper.rotation.y += dt * 0.2;
          }
        }
      }

      renderer.render(scene, camera);
    });

  } catch (err) {
    console.error(err);
    showError(err.message || 'Error iniciando AR. Asegurate de permitir el acceso a la cámara y usar HTTPS.');
  }
}

/* ==========================================================
 * Touch gestures (drag → rotate, pinch → scale)
 * ========================================================== */
const gestureState = {
  touching: false,
  startX: 0, startY: 0,
  rotX: 0, rotY: 0,
  pinchStart: 0,
  scaleStart: 1,
};

function setupGestures(wrappers, container, anchors) {
  function getActiveTarget() {
    for (let i = 0; i < anchors.length; i++) {
      if (anchors[i].group.visible) return wrappers[i];
    }
    return null;
  }

  container.addEventListener('touchstart', (e) => {
    const target = getActiveTarget();
    if (!target) return;

    gestureState.touching = true;
    if (e.touches.length === 1) {
      gestureState.startX = e.touches[0].clientX;
      gestureState.startY = e.touches[0].clientY;
      gestureState.rotX = target.rotation.x;
      gestureState.rotY = target.rotation.y;
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      gestureState.pinchStart = Math.hypot(dx, dy);
      gestureState.scaleStart = target.userData.targetScale;
    }
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    const target = getActiveTarget();
    if (!target) return;

    if (e.touches.length === 1) {
      const dx = e.touches[0].clientX - gestureState.startX;
      const dy = e.touches[0].clientY - gestureState.startY;
      target.rotation.y = gestureState.rotY + dx * 0.03;
      target.rotation.x = gestureState.rotX + dy * 0.03;
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const newScale = gestureState.scaleStart * (dist / gestureState.pinchStart);
      target.userData.targetScale = Math.min(Math.max(newScale, 0.3), 3);
      if (!target.userData.animatingIn) {
        target.scale.setScalar(target.userData.targetScale);
      }
    }
    e.preventDefault();
  }, { passive: false });

  container.addEventListener('touchend', () => {
    gestureState.touching = false;
  }, { passive: true });
}
