# Pingu-Time 🐧

**Organiza tu tiempo como una aventura.** Aplicación web responsiva e interactiva (PWA instalable) donde cada actividad del día es un **nivel**: al completarla, Pinwi, el pingüino asistente, avanza por el mapa.

- **Sitio publicado:** https://pingu-time-3ykzl.web.app
- **Aplicación:** https://pingu-time-3ykzl.web.app/app.html
- **Modo demo (sin iniciar sesión):** https://pingu-time-3ykzl.web.app/app.html?demo
- **Prototipo en Figma:** https://www.figma.com/design/DBmSWl6kPWHnN7vddWOfDb/
- **Repositorio:** _(pegar aquí el enlace de GitHub)_

Proyecto final del curso **Diseño de Interfaces de Programación**.

## Equipo y roles

| Integrante | Rol | Responsabilidad |
|---|---|---|
| Delgado García, Xiomara | Diseño y responsive (CSS) | Diseño visual, paleta pixel art y adaptación a móvil, tablet y escritorio. |
| Arqque Chara, Yoscelin | Figma y pruebas (Tester) | Funcionalidad del prototipo en Figma, pruebas en distintos dispositivos, reporte de fallos y revisión final. |
| Galindo Lagos, Diego | HTML y JavaScript | Semántica correcta, calendario, asistente Pinwi, validaciones y conexión con Firebase. |

## Estructura del proyecto

```
pingu-time/
├── public/                  ← sitio que se publica (es lo que va en el .zip)
│   ├── index.html           ← página principal con Bootstrap 5
│   ├── app.html             ← la aplicación (calendario, niveles, chat, avisos, perfil)
│   ├── css/
│   │   ├── landing.css      ← estilos de la página principal (BEM, sin !important)
│   │   └── app.css          ← estilos de la aplicación (solo !important necesarios, documentados)
│   ├── js/
│   │   ├── landing.js       ← menú, formulario validado, alertas, toast
│   │   ├── pixicons.js      ← íconos y accesorios en pixel art
│   │   ├── firebase-config.js
│   │   └── app/             ← la aplicación, dividida en módulos (se cargan en este orden)
│   │       ├── base.js           utilidades, estado guardado y sonidos
│   │       ├── render.js         render de pestañas y barra lateral
│   │       ├── niveles.js        mapa de misiones y caminata de Pinwi
│   │       ├── feriados.js       feriados de 15 países
│   │       ├── calendario.js     vistas Día, Semana, Mes y Año
│   │       ├── chat.js           chat y asistente que entiende frases en español
│   │       ├── avisos-perfil.js  avisos, perfil y recordatorios
│   │       ├── cuentas.js        Firebase, Google, correo e invitado
│   │       ├── juego.js          XP, regalo diario, insignias, tienda y retos
│   │       ├── temas.js          temas de temporada y amigos de Pinwi
│   │       └── inicio.js         bienvenida, inicio de sesión y arranque
│   ├── img/  fonts/         ← ilustraciones del Figma y fuentes propias
│   ├── manifest.webmanifest ← instalación como app (PWA)
│   └── sw.js                ← service worker (funciona sin internet)
├── docs/                    ← reporte de pruebas, guía de exposición y capturas
├── tools/                   ← herramientas del equipo (arte de temporada, capturas)
├── firebase.json  firestore.rules  server.js  package.json
```

## Bootstrap 5 en el proyecto

| Componente | Dónde |
|---|---|
| **Navbar colapsable** | `index.html` → menú superior (se convierte en hamburguesa en móvil) |
| **Grid responsiva** | Todas las secciones: `row-cols-1 row-cols-sm-2 row-cols-lg-4`, `col-lg-6`, `col-md-4` |
| **Carousel** | Sección *Estaciones*: los 4 temas con indicadores, flechas y cambio automático |
| **Modal** | Formulario *Contacto* (botón del menú, del pie o enlace `index.html#contacto`) |
| **Alerts** | Aviso "¡Nuevo!" descartable y alertas de error/éxito del formulario |
| **Toast** | Confirmación flotante al enviar el formulario |
| **Accordion** | Preguntas frecuentes |
| **Bootstrap Icons** | Menú, tarjetas, pasos, equipo, pie de página, formulario |
| **Scrollspy** | El menú marca la sección visible |

## Funciones de la aplicación

- **Calendario**: vistas Día, Semana, Mes y Año; huecos libres; feriados de 15 países.
- **Niveles**: mapa con sendero; Pinwi camina al completar cada misión.
- **Asistente Pinwi** (local, sin internet, por chat o por voz): entiende frases naturales como "agrega estudiar de las 8 de la mañana hasta las 9", "inglés todos los lunes a las 6 de la tarde", "correr de lunes a viernes a las 6", "dentista el 15 de diciembre a las 10", "¿qué tengo mañana?", "mueve deporte a las 19", "terminé universidad", "¿qué feriados vienen?".
- **Recordatorios** 10 minutos antes (notificaciones).
- **Gamificación**: XP, niveles, copos, retos semanales, insignias, tienda de accesorios.
- **Temas de temporada**: invierno, primavera, verano y otoño.
- **Cuentas**: Google, correo o invitado; progreso respaldado en Firebase.

## Cambios de esta versión

- **Bienvenida (`app.html` + `css/app.css` + `img/logo-start-pixel.png`)**: el título, el letrero "Organiza tus planes" y el botón EMPEZAR ahora son un solo logo pixel completo (con copos y postes, el del Figma), nítido y sin recortes. El botón EMPEZAR sigue siendo clicable.
- **Asistente Pinwi (`js/app/chat.js`)**: ahora hace en el calendario todo lo que se le pide, por chat o por voz:
  - Agenda en **cualquier fecha, también pasadas** (ya no rechaza "martes 24").
  - Repeticiones: "martes y jueves", "lunes, miércoles y viernes", "fines de semana", "cada 2 días", "todo el mes", "por 4 semanas".
  - Duración ("por 2 horas", "de 30 minutos") y "todo el día".
  - Eliminar una actividad, **todas las que se llamen igual**, un día, la semana, el mes o todo el calendario.
  - Mover un día completo a otro ("pasa todo de mañana al viernes"), copiar, cambiar categoría y completar todo.
  - Ver el mes ("qué tengo en diciembre") y **deshacer** el último cambio ("deshaz").
  - Si falta un dato, lo pregunta en vez de rechazar la orden.

## Cómo ejecutarlo

```
npm start            # http://localhost:3000
```
o abrir con la extensión *Live Server* de VS Code sobre la carpeta `public/`.

Publicar: `npx firebase-tools deploy --only hosting`.

### Entregables

| Qué | Cómo |
|---|---|
| Capturas escritorio y móvil | Con el servidor local corriendo: `bash tools/capturas.sh` → `docs/capturas/` |
| Informe técnico PDF | Completar los campos amarillos de `docs/informe/Informe.html` y ejecutar `bash tools/informe.sh 3` (3 = número de equipo) |
| `.zip` de entrega | `bash tools/empaquetar.sh 3` → `docs/entrega/Equipo3_ProyectoFinal.zip` |
| Reporte de pruebas (Tester) | `docs/Reporte_de_Pruebas.md` |
| Guía para la exposición y guion del video | `docs/Guia_de_Exposicion.md` |

## Arte de temporada

Las versiones de verano, otoño y primavera (`island-*`, `map-niveles-*`, `mountains-*`), el planeta de la bienvenida y el letrero se generan a partir del arte original de invierno con las herramientas de `tools/art` (no se publican):

```
cd tools/art
npm install
node seasons.js          # mapas, isla y fondo de cada estación
node planet.js           # planeta de las 4 estaciones + letrero de la bienvenida
```

`sprites.js` tiene los objetos de pixel art (sombrillas, árboles sin hojas, cerezos, calabazas…) y `seasons.js` dónde va cada uno.
