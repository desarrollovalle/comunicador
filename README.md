# Comunicador gráfico ValleScout

Herramienta web para que cualquier persona del equipo de la Región Valle del Cauca (Scouts de Colombia) cree piezas con la línea gráfica oficial: llena el formulario, sube una foto y descarga la imagen lista para redes.

## Plantillas

| Plantilla | Para qué sirve | Formatos |
|---|---|---|
| Evento | Invitaciones, encuentros, talleres, salidas | Historia 9:16, Post 4:5, Cuadrado 1:1 |
| Convocatoria | Voluntarios, comisiones, postulaciones | Historia, Post, Cuadrado |
| Mensaje | Fechas especiales, saludos, frases | Historia, Post, Cuadrado |
| Comunicado | Avisos oficiales y condolencias (tono sobrio) | Historia, Post, Cuadrado |
| Fotos con logos | Pone la tira de logos a una o muchas fotos | Original, 5:4, 4:5, 1:1, 9:16 |

Todas las piezas llevan la tira de logos en el orden oficial (Scouts de Colombia · Unidos Somos Más · ValleScout) y www.vallescout.org.co.

## Publicar en GitHub Pages (sin instalar nada)

1. Entra a https://github.com con la cuenta de la región (o crea una).
2. Botón **New repository** → nombre, por ejemplo `comunicador` → **Public** → **Create repository**.
3. En el repositorio vacío: **uploading an existing file** → arrastra **todo el contenido** de esta carpeta (`index.html`, `app.js`, `README.md` y la carpeta `assets`) → **Commit changes**.
4. **Settings → Pages** → en *Branch* elige `main` y carpeta `/ (root)` → **Save**.
5. En uno o dos minutos aparece el enlace: `https://NOMBRE-DE-LA-CUENTA.github.io/comunicador/`. Ese es el enlace para compartir con el equipo.

Para actualizar: vuelve a subir los archivos que cambien (mismo nombre) y haz *Commit*. El enlace no cambia.

## Sobre la tipografía Futura

La carpeta `assets/fonts` trae Futura Std (fuente comercial de Adobe), que la región tiene licenciada para uso web. Súbela junto con el resto de archivos.

Si algún día se retira la licencia, basta con borrar `assets/fonts`: la herramienta usa automáticamente **Jost** (gratuita y casi idéntica a Futura).

## Probar en el computador

Abrir `index.html` con doble clic no funciona bien (el navegador bloquea las fuentes y la descarga). Desde esta carpeta:

```powershell
python -m http.server 8000
```

y abre http://localhost:8000

## Estructura

- `index.html`: interfaz y estilos.
- `app.js`: plantillas y dibujo de las piezas (canvas a 1080 px de ancho).
- `assets/logos`: tira de logos (color y blanco) y logos institucionales.
- `assets/ramas`: hexágonos de las ramas.
- `assets/fonts`: Futura Std (ver nota de licencia).
