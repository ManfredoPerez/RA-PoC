# Plan de trabajo — PoC WebAR para PDFs Mayas

**Stack elegido:** HTML estático + MindAR.js + Three.js, deploy en Netlify.
**Objetivo:** Que al apuntar el celular a la página 71 (cabeza) o 75 (croquis La Danta) del PDF impreso, aparezca un modelo 3D rotable encima de la página.

---

## Fase 1 — Preparación de assets (1-2 horas)

### Paso 1.1 — Subir los PDFs originales
Coloca los dos PDFs en la carpeta `/RA/`. Los necesito para extraer las páginas exactas en alta resolución.

### Paso 1.2 — Extraer páginas marcador
De cada PDF, extraer las páginas 71 y 75 como **PNG/JPG a 300 DPI mínimo**. Estas imágenes serán los "marcadores" que el celular reconocerá. Mientras más detalle y contraste tengan, mejor el tracking.

### Paso 1.3 — Evaluar calidad del marcador
Usar la herramienta de MindAR (https://hiukim.github.io/mind-ar-js-doc/tools/compile) para subir las imágenes y obtener un *score* de tracking. Si la imagen tiene muchos detalles únicos (texto, ilustraciones, contraste alto) el score sube. Croquis simples pueden necesitar agregarles un borde decorativo o usar la página completa con texto.

### Paso 1.4 — Conseguir modelos 3D
Buscar en **Sketchfab**:
- "Mayan stone head" / "Mayan sculpture" / "Olmec head"
- "El Mirador pyramid" / "La Danta" / "Mesoamerican pyramid"
- "Maya temple 3D"

Filtrar por licencia **CC Attribution** (gratis, solo dar crédito) o **CC0** (totalmente libre). Descargar en formato `.glb` o `.gltf`.

Si no hay modelo decente de La Danta específicamente, alternativas:
- Usar un modelo genérico de pirámide maya escalonada y ajustar.
- Generar uno con IA (Meshy.ai, Tripo3D) usando la foto del croquis.
- Modelar en Blender desde el croquis (4-8 horas para algo simple).

### Paso 1.5 — Optimizar modelos para móvil
Los modelos de Sketchfab suelen ser pesados (10-50 MB). Para que carguen rápido en celular:
- Reducir polígonos en Blender (Decimate modifier) a < 50k triángulos.
- Comprimir texturas a 1024x1024 máximo.
- Usar **gltf-transform** o **Draco compression** para llegar a < 5 MB por modelo.

---

## Fase 2 — Setup del proyecto (30 min)

### Paso 2.1 — Estructura de carpetas
```
poc-ar/
├── index.html
├── ar-cabeza.html
├── ar-danta.html
├── assets/
│   ├── markers/
│   │   ├── cabeza.mind        (compilado de la imagen marcador)
│   │   └── danta.mind
│   ├── models/
│   │   ├── cabeza.glb
│   │   └── danta.glb
│   └── images/
│       ├── cabeza-marker.jpg  (la imagen original para preview/print)
│       └── danta-marker.jpg
├── css/
│   └── styles.css
└── js/
    └── ar-scene.js
```

### Paso 2.2 — Compilar los marcadores `.mind`
Usar https://hiukim.github.io/mind-ar-js-doc/tools/compile para convertir cada imagen marcador en un archivo `.mind` (formato propietario de MindAR optimizado para tracking en tiempo real).

### Paso 2.3 — Crear cuenta en Netlify
Cuenta gratis en https://netlify.com. Más adelante solo arrastrás la carpeta del proyecto a su dashboard y queda online con HTTPS (la cámara del navegador **requiere HTTPS**).

---

## Fase 3 — Desarrollo del visor AR (2-4 horas)

### Paso 3.1 — Página principal (`index.html`)
Landing simple con dos botones grandes: "Ver Cabeza Maya en AR" y "Ver La Danta en AR". Cada uno abre el visor correspondiente. Incluir instrucciones: "Permite acceso a la cámara y apunta a la página XX del libro".

### Paso 3.2 — Visor AR (`ar-cabeza.html`, `ar-danta.html`)
Cada página carga MindAR + Three.js desde CDN, configura el marcador correspondiente, carga el modelo y lo muestra anclado a la imagen detectada.

Estructura mínima:
```html
<script src="https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js"></script>
<script type="module">
  import * as THREE from 'three';
  import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
  // ... inicializar MindARThree, cargar .mind y .glb
</script>
```

### Paso 3.3 — Interacciones
- **Auto-rotación lenta** del modelo cuando el marcador es detectado.
- **Drag con dedo** para rotar manualmente.
- **Pinch** para hacer zoom.
- **Botón "snapshot"** para que el usuario tome foto del momento.

### Paso 3.4 — UX y feedback
- Mensaje "Buscando marcador..." mientras no detecta.
- Indicador visual cuando detecta la página.
- Botón de ayuda con la imagen de la página correcta.
- Fallback: si la cámara no funciona o el dispositivo no soporta WebAR, mostrar el modelo en un visor `<model-viewer>` simple sin tracking.

---

## Fase 4 — Deploy y pruebas (1 hora)

### Paso 4.1 — Deploy a Netlify
Arrastrar la carpeta `poc-ar/` al dashboard de Netlify. Te da una URL tipo `https://wonderful-cat-12345.netlify.app`. Cambiar el nombre del subdominio a algo memorable: `https://maya-ar-poc.netlify.app`.

### Paso 4.2 — Generar QR code
Convertir la URL en QR code (https://qrcode-monkey.com) para imprimirlo junto al PDF o en una postal de prueba. La gente escanea → abre la URL → permite cámara → apunta al PDF → magia.

### Paso 4.3 — Imprimir páginas marcador
Imprimir las páginas 71 y 75 en papel mate (no brillante — los reflejos arruinan el tracking). Tamaño carta o A4. Probar también con la versión digital del PDF en pantalla — funciona pero es menos cómodo.

### Paso 4.4 — Pruebas en dispositivos reales
Probar en mínimo:
- iPhone con Safari (iOS 14+).
- Android con Chrome.
- Tablet si tenés.
- Distintas condiciones de luz (natural, fluorescente, baja luz).
- Distintas distancias (20cm a 1m del marcador).

---

## Fase 5 — Iteración y mejoras opcionales (variable)

Una vez que el PoC base funciona, estas son las mejoras posibles:

- **Audio narrativo** que explique la pieza mientras se ve en 3D.
- **Hotspots interactivos** en el modelo (toca un punto → info adicional).
- **Multi-marcador**: detectar varias páginas del PDF en la misma sesión.
- **Animaciones** del modelo (la pirámide construyéndose por capas, la cabeza rotando para mostrar todos los ángulos).
- **Comparación**: ver cómo se vería La Danta en su época vs. ruinas actuales.
- **Compartir en redes**: botón para grabar video de la experiencia AR.
- **Analytics**: pasar a Astro/Next.js si querés saber cuántas personas escanean cada página.

---

## Tiempos estimados totales

| Fase | Trabajo tuyo | Trabajo mío |
|---|---|---|
| 1 — Assets | Subir PDFs, decidir modelos | Extraer páginas, buscar modelos, optimizar |
| 2 — Setup | Crear cuenta Netlify | Generar estructura del proyecto |
| 3 — Desarrollo | Revisar y dar feedback | Escribir todo el código HTML/JS |
| 4 — Deploy | Subir a Netlify, imprimir | Preparar paquete final, instrucciones |
| 5 — Iteración | Decidir features | Implementar |

**Total para tener PoC funcionando: 1 día de trabajo concentrado** (asumiendo modelos 3D ya conseguidos).

---

## Costos

- MindAR.js: **Gratis** (open source MIT).
- Three.js: **Gratis** (MIT).
- Netlify hosting: **Gratis** (plan free hasta 100 GB/mes de bandwidth).
- Modelos Sketchfab CC: **Gratis** (con atribución).
- Dominio custom (opcional): ~$12/año.

**Costo total para PoC: $0.**

---

## Riesgos y consideraciones

1. **iOS Safari es estricto**: requiere HTTPS y permisos de cámara explícitos. Por eso Netlify (que da HTTPS automático).
2. **Modelos pesados** matan la experiencia en celulares viejos. Optimizar es clave.
3. **Tracking de marcadores simples**: si el croquis de la página 75 es muy esquemático (pocas líneas, poco contraste), el tracking puede fallar. Solución: usar la página completa con texto alrededor como marcador.
4. **Iluminación**: tracking funciona mal con sombras fuertes o reflejos. Probar siempre en condiciones reales del usuario final.
5. **Licencias de modelos**: respetar atribución si usás CC-BY. Documentar las fuentes.

---

## Referencias clave

- MindAR docs: https://hiukim.github.io/mind-ar-js-doc/
- Three.js docs: https://threejs.org/docs/
- Sketchfab: https://sketchfab.com/
- Compile marker tool: https://hiukim.github.io/mind-ar-js-doc/tools/compile
- Netlify drop: https://app.netlify.com/drop
- Optimizador de modelos GLB: https://gltf.report/
