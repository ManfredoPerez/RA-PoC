# PoC WebAR — El Mirador

Prueba de concepto de realidad aumentada sobre dos páginas del libro de El Mirador y reliquias mayas.

## Cómo funciona

Estático puro: HTML + JS que corre 100% en el navegador del celular. No hay backend.

- **MindAR.js** detecta las páginas marker (cabeza pág. 71, La Danta pág. 75) usando la cámara.
- **Three.js** renderiza los modelos 3D anclados a esas páginas.
- Al detectarse el marker, el modelo aparece flotando encima y se puede rotar (drag) y escalar (pinch).
- Los archivos `.mind` se compilan automáticamente la primera vez y se cachean en `localStorage`.

## Estructura

```
poc-ar/
├── index.html          ← landing con dos experiencias
├── ar-cabeza.html      ← visor AR para la cabeza de estuco
├── ar-danta.html       ← visor AR para la pirámide La Danta
├── _headers            ← config de Netlify (CORS para Three.js)
├── css/styles.css
├── js/ar-scene.js      ← lógica común de AR
└── assets/
    ├── markers/        ← imágenes JPG de las páginas a detectar
    ├── models/         ← .glb optimizados (estuco 9 MB, danta 1.2 MB)
    └── images/         ← previews para la landing
```

## Deploy a Netlify (recomendado)

1. Andá a https://app.netlify.com/drop
2. Arrastrá la carpeta `poc-ar/` al recuadro.
3. Te da una URL tipo `https://random-name-12345.netlify.app`.
4. Cambiá el nombre del subdominio en Site Settings.

**Importante:** la cámara del navegador requiere HTTPS, por eso Netlify (que da HTTPS gratis automático). NO funciona si abrís `index.html` desde `file://` o desde un servidor HTTP plano.

## Probar localmente

```bash
# Opción 1: Python
cd poc-ar
python3 -m http.server 8000

# Opción 2: Node
npx serve poc-ar

# Después abrí http://localhost:8000 en el navegador del MISMO PC
# Para probar desde el celular en HTTPS local: usar ngrok o localtunnel
```

Para probar en celular con HTTPS desde tu máquina:
```bash
npx ngrok http 8000
# te da una URL https temporal accesible desde el celular
```

## Cómo se usa (usuario final)

1. Imprimir las páginas 71 y 75 del PDF original (o tener el PDF abierto en otra pantalla).
2. Abrir la URL del PoC en el celular.
3. Permitir acceso a la cámara.
4. Tocar la experiencia deseada.
5. Apuntar la cámara a la página correspondiente.
6. El modelo 3D aparece y se puede rotar con un dedo, escalar con pinch.

## Compatibilidad

- iOS Safari 14+
- Android Chrome 80+
- iPad/Android tablets
- Requiere HTTPS y permiso de cámara

## Limitaciones del PoC

- El modelo de la cabeza no es la pieza original (es una similar).
- El modelo de la pirámide es genérico, no la Danta exacta.
- El tracking se pierde si hay reflejos fuertes o sombras en la página.
- La primera carga compila el marker (10-20 seg); las siguientes son instantáneas.

## Ajustes finos

Editar en `ar-cabeza.html` y `ar-danta.html`:
- `modelScale`: tamaño del modelo (1.0 = 1x el ancho del marker).
- `modelOffsetY`: cuánto eleva el modelo sobre la página.

Editar en `js/ar-scene.js`:
- `wrapper.rotation.y += dt * 0.3`: velocidad de auto-rotación.
- `Math.min(Math.max(newScale, 0.3), 3)`: límites del pinch zoom.
