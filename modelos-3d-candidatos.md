# Modelos 3D candidatos para el PoC

Búsqueda en Sketchfab y otros repositorios de modelos open-source para los dos marcadores del PDF.

---

## Para la cabeza modelada en estuco (página 71)

La pieza original es una *cabeza de estuco* del Grupo La Muerta, Estructura A1. Lo más fiel sería un modelo escaneado de una pieza maya real similar.

### Opción A — Tokovinine Maya Architecture (Recomendado)
- **Autor:** Alexandre Tokovinine, arqueólogo especialista en epigrafía maya con fotogrametría académica
- **Colección:** Ancient Maya Architecture, incluye máscaras de estuco reales de Uaxactún (sitio Preclásico cercano a El Mirador)
- **Licencia:** Creative Commons Attribution (gratis con crédito)
- **Calidad:** Alta — escaneo real de piezas arqueológicas
- **URL:** https://sketchfab.com/tokovinin3d/collections/ancient-maya-architecture-9fa53fb0943e4d16b69692f4cccb77c2
- Buscar específicamente: "Stucco Mask H-South Uaxactun" o "Restored stucco mask E-VII-sub"
- **Pro:** Es la opción más cercana arqueológicamente a la cabeza del PDF
- **Contra:** Requiere atribución visible

### Opción B — Maya Head Full Smooth
- **Autor:** Galair
- **URL:** https://sketchfab.com/3d-models/maya-head-full-smooth-1360bc0f7d844867a8b7ce73bb478096
- **Licencia:** Por verificar en la página
- **Calidad:** Genérica pero limpia
- **Pro:** Forma humana clara, fácil de mostrar
- **Contra:** No es una pieza arqueológica real

### Opción C — Mayan Figurine
- **Autor:** 4visualization
- **URL:** https://sketchfab.com/3d-models/mayan-figurine-89e4f339567e4b86952f2ada856a07bc
- **Tipo:** Figurina de piedra fundida
- **Pro:** Estética arqueológica
- **Contra:** Es figura completa, no cabeza aislada

### Opción D — Smithsonian Open Access
- **URL:** https://3d.si.edu/collections/openaccesshighlights
- **Perfil Sketchfab:** https://sketchfab.com/Smithsonian
- **Licencia:** CC0 (dominio público total — el ideal)
- **Pro:** Sin obligación de atribución, calidad museo
- **Contra:** Hay que buscar a mano si tienen alguna cabeza maya específica

---

## Para La Danta (página 75)

Aquí está más difícil. La Danta es un sitio único — solo hay un modelo específico y es de pago.

### Opción A — El Mirador Grupo La Danta (Match exacto, pero PAGO)
- **Autor:** Jaguarcilloviajero
- **URL:** https://sketchfab.com/3d-models/el-mirador-guatemala-grupo-la-danta-22f629ee1c7244e1a38ed2636df6fbbb
- **Licencia:** Royalty Free (Sketchfab Store, ~$15-50)
- **Calidad:** Match perfecto con el croquis del PDF
- **Pro:** Es exactamente La Danta
- **Contra:** Cuesta dinero (rompe el "PoC a $0")

### Opción B — Building B, Group II, Holmul (Recomendado para PoC gratis)
- **Autor:** Alexandre Tokovinine
- **URL:** https://sketchfab.com/3d-models/building-b-group-ii-holmul-11cd398b1051488ca51e5efd16ad5edc
- **Licencia:** Creative Commons (verificar variante)
- **Tipo:** Estructura triádica preclásica real (mismo estilo arquitectónico que La Danta)
- **Pro:** Académicamente correcto, mismo período y región
- **Contra:** No es La Danta literal, es una estructura "hermana"

### Opción C — Generar con IA desde el croquis
- **Herramientas:** Meshy.ai, Tripo3D, Luma AI Genie
- **Input:** El recorte `danta_ilustracion.jpg` que ya tenemos
- **Pro:** Resultado parecido al croquis del libro, gratis o ~$10
- **Contra:** Calidad variable, puede salir raro
- **Tiempo:** 5 minutos

### Opción D — Modelar en Blender desde el croquis
- **Esfuerzo:** 4-8 horas para algo decente con texturas
- **Pro:** Control total, exacto al croquis
- **Contra:** Requiere skills de modelado o contratar a alguien

### Opción E — Pirámide maya genérica (fallback rápido)
- **Mayan Temple by Microsoft:** https://sketchfab.com/3d-models/mayan-temple-6eaca8031502499db6c1041b6c99ef96
- **Mayan Pyramid by MihaiZ:** https://sketchfab.com/3d-models/mayan-pyramid-d1d0ecb14fda4d9a999548dd883e064b
- **Maya Pyramid by chachan (Pre-clásico):** https://sketchfab.com/3d-models/maya-pyramid-57951727d4b347e59c9107dae0dd2809
- **Pro:** Listos para usar, gratis
- **Contra:** No son La Danta, son pirámides genéricas mayas

---

## Mi recomendación para arrancar el PoC

**Para validar la idea sin gastar tiempo ni dinero:**

1. **Cabeza:** Buscar en la colección de Tokovinine una máscara de estuco preclásica, descargar el `.glb`. Si no carga rápido, usar la "Maya Head Full Smooth" como placeholder.
2. **La Danta:** Empezar con el modelo de Holmul de Tokovinine (estructura triádica del mismo período). El usuario verá una pirámide maya preclásica real, aunque no sea literalmente La Danta. En el texto de la app aclarar: *"Modelo de referencia: Estructura B, Holmul — arquitectura triádica preclásica análoga a La Danta"*.
3. **Si el PoC funciona y querés invertir:** comprar el modelo específico de La Danta de Jaguarcilloviajero (~$30) o generar uno con IA.

---

## Próximos pasos

1. Vos (waga): visitar 2-3 de los links de arriba y elegir cuáles modelos querés usar.
2. Yo: descargar los `.glb`, optimizarlos para web (< 5 MB cada uno), y dejarlos listos en `RA/models/`.
3. Yo: armar el prototipo HTML+MindAR con esos modelos integrados.

**Nota sobre descarga:** Sketchfab requiere login para descargar. Te paso la opción más práctica:
- Crear cuenta gratis en Sketchfab.
- Loguearte, ir al modelo, click en "Download 3D Model" → elegir formato `.glb`.
- Subir el archivo a la carpeta `RA/models/` y yo lo proceso desde ahí.

Alternativa: si me das tus credenciales temporales o usás un modelo CC0 (Smithsonian), podría descargarlo directamente, pero por seguridad es mejor que vos manejes los downloads.
