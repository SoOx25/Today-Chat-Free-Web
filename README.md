# Today Chat Free web

Sitio estático para entrar como invitado o con una cuenta a las salas aprobadas.
Pulsa una sala de la lista para entrar directamente. Usa el mismo
Supabase y los canales privados `room:<id>` de Android. Los mensajes se muestran
al instante y se envían en segundo plano mediante la función existente
`realtime-send`, que comprueba permisos y los retransmite a la sala. El backend
actual no permite enviar Broadcast directamente desde el cliente.
Los contadores de las salas usan Presence del lobby; `—` indica que todavía no
hay una conexión de Presence disponible.

Los invitados empiezan con el nick en negro y pueden personalizarlo por caracteres.
Una cuenta permite conservar el nick y sus formatos, conservar cargos, anclar
salas y solicitar nuevas salas. Las salas muestran sus fachadas y bienvenidas
configuradas y pueden buscarse por nombre.
El editor web incluye las mismas paletas, formatos, alfabetos Unicode, símbolos
y emojis que Android. `editor-options.js` contiene una copia generada de las
opciones de `packages/shared/src/editorOptions.ts`, para que la web pueda
publicarse como sitio independiente.

El enlace de descarga de Android consulta `app_versions` en Supabase al iniciar
y cada cinco minutos. Para actualizarlo, publica el APK en el repositorio de
releases y registra su versión y URL directa en esa tabla. Solo se aceptan
enlaces HTTPS de APK de ese repositorio; si falla la consulta se conserva el
último enlace conocido y se muestra un aviso.

Dentro de una sala, **Ajustes** reúne usuarios conectados, comandos y opciones
de moderación según los permisos del servidor. Al pulsar un usuario se muestran
las acciones disponibles para su cargo. La lista también aparece al lado del
chat en pantallas amplias; en pantallas estrechas se consulta desde Ajustes.
**Salir de la sala** aparece encima de la lista de usuarios, también en Ajustes
en pantallas estrechas. Al recargar, las cuentas registradas pueden recuperar la
sala si sigue disponible y la membresía continúa habilitada. Los invitados
reciben una nueva identidad y vuelven a la lista de salas.
En móviles, los controles de cuenta y nick quedan debajo del chat.
El botón **A** permite elegir el color
del texto de los mensajes públicos entre colores legibles sobre blanco; no
cambia el estilo del nick. El botón de emoji situado a la izquierda del campo
inserta emojis en el mensaje. Las acciones de moderación notificadas aparecen
en el chat. Los privados se abren en pestañas bajo la bienvenida: **Sala**
vuelve al chat público y la **X** cierra una conversación. Solo aparecen mientras
hay conversaciones privadas abiertas. Las pestañas indican
mensajes sin leer. Los privados solo se entregan a destinatarios conectados;
para responder deben estar en la misma sala.

El color del texto se comparte con otros clientes web. Android requiere una
versión de la aplicación compatible para mostrarlo; las versiones anteriores
siguen mostrando el mensaje sin ese color.

Al salir de una sala se elimina el usuario invitado y se crea otro para seguir
navegando. Al cerrar o recargar la página se borra la sesión local del invitado
y se solicita a `cleanup-guest` que elimine su usuario de Supabase. Esta solicitud
es de mejor esfuerzo: el navegador o una interrupción de red pueden impedir que
llegue al servidor, por lo que algún usuario temporal podría permanecer allí.
Las cuentas registradas no se eliminan ni se cierran con este procedimiento.
Los mensajes no se guardan en el servidor: el navegador conserva hasta 50
mensajes locales por conversación y usuario. Borrar los datos del navegador
elimina ese historial.

## Publicar

La carpeta `web` puede publicarse como un repositorio independiente, con
`index.html` en la raíz. Incluye `config.js`: contiene la URL y la clave
**publicable** de Supabase, no una clave `service_role`.

Para Vercel, importa ese repositorio y usa la raíz del proyecto con el
framework **Other**, sin comando de compilación. El sitio es estático y no
requiere ejecutar un servidor propio. La URL publicada requiere acceso al CDN
de Supabase y al proyecto Supabase configurado.

Si cambia el dominio público, actualiza la URL canónica y los metadatos de
`index.html`, así como las URL de `robots.txt` y `sitemap.xml`. Después de
publicar, puedes enviar el sitemap en Google Search Console; la indexación no
es inmediata ni está garantizada.

Para probar localmente, sirve la carpeta con cualquier servidor HTTP estático.
No abras `index.html` directamente con `file://`. Las pruebas de limpieza de
invitados se ejecutan con `node --test tests\guest-session.test.cjs` desde
esta carpeta.
