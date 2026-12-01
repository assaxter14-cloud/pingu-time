# Reporte de pruebas — Pingu-Time

| | |
|---|---|
| **Proyecto** | Pingu-Time — aplicación web responsiva (HTML + CSS + JS + Bootstrap 5) |
| **Rol** | Figma y pruebas (Tester) — Arqque Chara, Yoscelin |
| **Sitio probado** | https://pingu-time-3ykzl.web.app (página principal) y `/app.html` (aplicación) |
| **Fecha** | 28/11/2026 |
| **Navegadores** | Brave y Microsoft Edge (Windows 11), Chrome en Android _(completar)_ |
| **Tamaños de pantalla** | 360×740 · 390×844 (móvil) · 768×1024 (tablet) · 1280×720 · 1366×768 · 1920×1000 (escritorio) |

## 1. Metodología

1. **Pruebas manuales** de cada pantalla, botón y enlace, en móvil y escritorio.
2. **Revisión automática de desbordes**: un script recorre todas las pantallas (bienvenida, inicio de sesión, calendario en sus 4 vistas, niveles, chat, avisos, perfil, tienda, retos, temas y formulario) y marca cualquier texto que se salga de su cuadro o de la pantalla. Se ejecutó en 5 tamaños.
3. **Validación del formulario** con datos vacíos, incorrectos y correctos.
4. **Verificación de enlaces y archivos** publicados (respuesta HTTP 200).
5. **Pruebas de usuario**: una compañera usó la app en su celular y reportó observaciones (sección 3).

## 2. Checklist de pruebas

### 2.1 Página principal (Bootstrap 5)

| ID | Prueba | Resultado esperado | Estado |
|---|---|---|---|
| P-01 | Menú en móvil: tocar el botón ☰ | El Navbar se despliega y se cierra al elegir una sección | ✅ |
| P-02 | Enlaces del menú (Inicio, Funciones, Estaciones, Cómo funciona, Equipo, Preguntas) | Bajan a la sección correcta; el menú marca la sección visible (Scrollspy) | ✅ |
| P-03 | Botón "Abrir la app" / "Empezar gratis" | Abre `app.html` | ✅ |
| P-04 | Carousel de estaciones | Cambia solo cada 4,5 s; flechas e indicadores funcionan | ✅ |
| P-05 | Alerta "¡Nuevo!" | Se cierra con la ✕ | ✅ |
| P-06 | Preguntas frecuentes (Accordion) | Se abre una pregunta y se cierra la anterior | ✅ |
| P-07 | Botón "volver arriba" | Aparece al bajar y sube al inicio | ✅ |
| P-08 | Enlace directo `index.html#contacto` | Abre el formulario | ✅ |
| P-09 | Sin scroll horizontal en 360, 390, 768, 1366 y 1920 px | Ningún elemento se sale de la pantalla | ✅ |

### 2.2 Formulario de contacto (Modal)

| ID | Prueba | Datos | Resultado esperado | Estado |
|---|---|---|---|---|
| F-01 | Enviar vacío | — | Alerta roja con los 5 errores y campos marcados en rojo | ✅ |
| F-02 | Nombre inválido | "X" | "Escribe tu nombre (solo letras, mínimo 2)" | ✅ |
| F-03 | Correo inválido | "xiomara" | "Escribe un correo válido…" | ✅ |
| F-04 | Mensaje corto | "corto" | "El mensaje debe tener al menos 10 caracteres" | ✅ |
| F-05 | Sin aceptar condiciones | casilla vacía | "Debes aceptar para enviar" | ✅ |
| F-06 | Datos correctos | nombre, correo, tipo, mensaje, casilla | Alerta verde "¡Gracias…!", aviso flotante (Toast), se guarda y se limpia el formulario | ✅ |
| F-07 | Contador de caracteres | escribir en Mensaje | Muestra "N / 500 caracteres" | ✅ |

### 2.3 Aplicación

| ID | Prueba | Resultado esperado | Estado |
|---|---|---|---|
| A-01 | Entrar como invitado / modo demo (`app.html?demo`) | Abre el calendario con actividades de ejemplo | ✅ |
| A-02 | Crear actividad desde "+ Agregar" | Aparece en Día, Semana, Mes y en Niveles | ✅ |
| A-03 | Completar una misión | Pinwi camina al siguiente nivel, suma 50 XP, suena | ✅ |
| A-04 | Chat: "agrega estudiar mañana de 15 a 17" | Crea la actividad | ✅ |
| A-05 | Chat: "¿qué feriados vienen?" | Lista los próximos feriados del país | ✅ |
| A-06 | Vistas Día / Semana / Mes / Año | Cambian sin errores; el Año muestra feriados | ✅ |
| A-07 | Temas de temporada | Cambian el mapa, el fondo y el amigo de Pinwi | ✅ |
| A-08 | Tienda: comprar y usar accesorio | Pinwi lo lleva puesto (pixel art) | ✅ |
| A-09 | Inicio de sesión con correo y con usuario | Entra; si falta el correo, explica qué escribir | ✅ |
| A-10 | Inicio de sesión con Google | Abre la ventana de Google sin error 400 | ⏳ _(confirmar con cuenta real)_ |
| A-11 | Instalar como app (PWA) y abrir sin internet | Se instala y abre sin conexión | ⏳ _(confirmar en celular)_ |
| A-12 | Revisión automática de desbordes (5 tamaños) | 0 textos fuera de su cuadro | ✅ |

### 2.4 Accesibilidad y calidad

| ID | Prueba | Estado |
|---|---|---|
| C-01 | Todas las imágenes tienen `alt` (decorativas con `alt=""`) | ✅ |
| C-02 | Campos del formulario con `<label>` y mensajes de error asociados | ✅ |
| C-03 | Títulos en orden (un `h1`, secciones con `h2`, tarjetas con `h3`) | ✅ |
| C-04 | Enlace "Saltar al contenido" con el teclado (Tab) | ✅ |
| C-05 | Botones con `aria-label` cuando solo tienen ícono | ✅ |
| C-06 | Ortografía de los textos revisada | ✅ |
| C-07 | Todos los archivos publicados responden (HTTP 200) | ✅ |

## 3. Fallos detectados y corregidos

| ID | Fallo reportado | Corrección aplicada | Estado |
|---|---|---|---|
| B-01 | Al entrar con Google: "Error 400: redirect_uri_mismatch" | Se usa el dominio de autenticación autorizado por Google (`firebaseapp.com`) | ✅ Corregido |
| B-02 | Al iniciar sesión con el nombre de usuario pedía un "@" | El campo acepta usuario o correo y explica qué escribir | ✅ Corregido |
| B-03 | Los botones del panel tapaban el nivel y la barra de XP | Encabezado más compacto; botones debajo | ✅ Corregido |
| B-04 | No se entendía qué era el "105" | Ahora dice "⭐ 105 XP" y explica qué es la XP | ✅ Corregido |
| B-05 | Al entrar mostraba Niveles; se pidió Calendario | La app abre en el Calendario | ✅ Corregido |
| B-06 | El texto del globo de Pinwi se salía del cuadro | Muestra un resumen y ajusta el tamaño de letra | ✅ Corregido |
| B-07 | El texto del globo se partía en columnas | Se muestra como un solo párrafo con el ícono en línea | ✅ Corregido |
| B-08 | Los accesorios de Pinwi parecían emojis pegados | Rediseñados en pixel art (12 accesorios) | ✅ Corregido |
| B-09 | Los emojis de la interfaz no combinaban con el estilo | Reemplazados por 34 íconos pixel art | ✅ Corregido |
| B-10 | El perfil se veía vacío | Cada bloque en su tarjeta con borde y fondo | ✅ Corregido |
| B-11 | En pantallas anchas, el anillo del planeta quedaba detrás del letrero | El planeta se centra en el espacio libre | ✅ Corregido |
| B-12 | Nombres de feriados cortados en la vista Mes | Usan 2–3 líneas completas | ✅ Corregido |
| B-13 | La frase de la bienvenida no aparecía en vertical | Corregido su posicionamiento | ✅ Corregido |
| B-14 | La meta del mapa de Niveles se encimaba con el marco | Meta compacta y mapa más alto | ✅ Corregido |
| B-15 | Algunos usuarios veían una versión vieja de la app | La app se actualiza sola al publicar una nueva versión | ✅ Corregido |
| B-16 | "Agrega martes 24 cocinar a las 7 a 8" se agendaba el martes 1 | El asistente entiende "día + número" (martes 24), muestra la fecha completa y avisa si ya pasó | ✅ Corregido |
| B-17 | El chat no entendía preguntas ni recordaba lo anterior | Nuevas preguntas (¿qué sigue?, ¿a qué hora es…?, ¿tengo algo a las 5?), renombrar, alargar y memoria: si falta la hora la pregunta | ✅ Corregido |
| B-18 | Se podían agendar actividades en fechas u horas que ya pasaron | El chat y el formulario no lo permiten; Pinwi propone la siguiente opción y la agenda con un "sí" | ✅ Corregido |
| B-19 | Etiquetas del tablero (fecha, mes, nombre de usuario) cortaban el texto y un clavo del marco las tapaba | Las etiquetas se ajustan al texto y el marco lleva clavos solo abajo | ✅ Corregido |

## 4. Revisión final

- **Enlaces:** menú, botones, pie de página y enlaces internos verificados.
- **Funcionalidades:** formulario, carrusel, modal, alertas, toast, acordeón y la aplicación completa.
- **Responsive:** sin desbordes en 6 tamaños de pantalla (ver capturas en `docs/capturas/`).
- **Ortografía:** revisada en la página principal y en la aplicación.

**Conclusión del tester:** el proyecto cumple los requisitos funcionales y visuales; quedan por confirmar en dispositivos reales los puntos A-10 y A-11.
