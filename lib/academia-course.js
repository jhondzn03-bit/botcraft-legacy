/**
 * Curso de BOTCRAFT ACADEMY: «Crea tu bot de WhatsApp desde cero».
 *
 * Cada lección mantiene el formato que usan `lib/clases.js` y el generador de
 * videos: title, tag, level, duration, goal, requirements, steps, errors,
 * verify, tips y task.
 */
export const COURSE = [
  {
    title: 'Qué vas a crear: el plano de tu bot',
    tag: 'Punto de partida',
    level: 'Principiante',
    duration: '12 min',
    goal:
      'Entender qué piezas forman un bot de WhatsApp antes de escribir la primera línea: conexión, sesión, comandos y configuración. Es el mapa del curso completo.',
    requirements: [
      'Un teléfono Android o una computadora con Linux. Todo el curso se puede hacer en Termux.',
      'Un número de WhatsApp para el bot (puede ser tu segundo número).'
    ],
    steps: [
      {
        title: 'Qué es un bot de WhatsApp',
        body: [
          'Un bot es un programa que se conecta a WhatsApp como si fuera otro dispositivo',
          'y responde solo cuando alguien escribe un comando.',
          '',
          'No necesitas la API oficial ni una cuenta empresarial: usamos *Baileys*, una',
          'librería que habla el protocolo multi-dispositivo, igual que WhatsApp Web.',
          '',
          'Tu teléfono sigue funcionando normal; el bot queda como "dispositivo vinculado".'
        ]
      },
      {
        title: 'Las cuatro piezas que vas a construir',
        body: [
          '1. *Conexión*: `index.js` abre la sesión y escucha mensajes.',
          '2. *Sesión*: la carpeta `session/` guarda las llaves. Sin ella hay que vincular otra vez.',
          '3. *Comandos*: archivos en `plugins/` con una función `run()` cada uno.',
          '4. *Configuración*: `config.js` con el nombre, el dueño y el prefijo.',
          '',
          'Cuando algo falle, sabrás en cuál de las cuatro mirar. Eso es la mitad del trabajo.'
        ]
      },
      {
        title: 'El recorrido del curso',
        body: [
          '▸ Clases 2-4: preparar Termux, crear la carpeta y ordenar el proyecto.',
          '▸ Clases 5-7: configuración, dependencias y vinculación del número.',
          '▸ Clases 8-11: conexión, lectura de mensajes y tus primeros comandos.',
          '▸ Clases 12-14: menú automático, mantenerlo encendido y subirlo a un VPS.',
          '▸ Clases 15-16: seguridad, publicación y respaldos.',
          '',
          'Al final tendrás un bot propio, funcionando y con su código en tu poder.'
        ]
      }
    ],
    errors: [
      {
        problem: '«No entiendo nada de programación»',
        fix: 'El curso es práctico: copias comandos, los ejecutas y ves el resultado. No hace falta experiencia previa.'
      },
      {
        problem: '«¿Puedo hacerlo desde mi celular?»',
        fix: 'Sí. Termux es una terminal Linux dentro de Android y alcanza para todo el curso.'
      }
    ],
    verify: [
      'Puedes nombrar las cuatro piezas: conexión, sesión, comandos y configuración.',
      'Sabes qué carpeta no se comparte nunca: `session/`.'
    ],
    tips: [
      'Haz el curso en orden: cada clase usa lo que construiste en la anterior.',
      'Copia los comandos tal cual y cambia solo los nombres que se indiquen.',
      'Si un paso falla, lee el error completo antes de repetir el comando.',
      'Ten a mano el número del bot y tu número personal de dueño.'
    ],
    task:
      'Abre la app de notas y escribe: nombre de tu bot, número que usará y en qué dispositivo lo vas a montar (Termux o VPS).'
  },
  {
    title: 'Actualizar Termux e instalar Node.js, Git y FFmpeg',
    tag: 'Preparación',
    level: 'Principiante',
    duration: '18 min',
    goal:
      'Dejar Termux actualizado y con las tres herramientas que todo bot necesita: Node.js para ejecutarlo, Git para traer el código y FFmpeg para stickers y audio.',
    requirements: [
      'Termux instalado desde F-Droid o GitHub, nunca desde Play Store (esa versión está abandonada).',
      'Conexión a internet estable.'
    ],
    steps: [
      {
        title: 'Actualizar los paquetes de Termux',
        body: [
          'Abre Termux y ejecuta, en este orden:',
          '',
          '`pkg update -y && pkg upgrade -y`',
          '',
          'Si pregunta por los archivos de configuración, responde *Y* (instalar la versión nueva).',
          'Al terminar, cierra y vuelve a abrir Termux para que todo quede cargado.'
        ]
      },
      {
        title: 'Instalar lo necesario',
        body: [
          'Un solo comando instala todo:',
          '',
          '`pkg install -y nodejs git ffmpeg`',
          '',
          '▸ *Node.js* ejecuta el bot. Necesitas la versión 20 o superior.',
          '▸ *Git* descarga y actualiza el proyecto.',
          '▸ *FFmpeg* convierte videos y audios para stickers.'
        ]
      },
      {
        title: 'Comprobar las versiones',
        body: [
          'Verifica que quedó bien instalado:',
          '',
          '`node -v`  → debe decir v20 o mayor',
          '`git --version`',
          '`ffmpeg -version`',
          '',
          'Si `node -v` da un número menor a 20, actualiza con `pkg upgrade nodejs`.'
        ]
      },
      {
        title: 'Dar permisos de almacenamiento (opcional)',
        body: [
          'Solo si vas a guardar archivos fuera de Termux:',
          '',
          '`termux-setup-storage`',
          '',
          'Acepta el permiso de Android. Se crea la carpeta `~/storage`, pero el bot puede',
          'vivir tranquilamente dentro de `~` sin este paso.'
        ]
      }
    ],
    errors: [
      {
        problem: '«pkg: command not found»',
        fix: 'Estás en otra terminal (por ejemplo Termux de Play Store o una app distinta). Instala Termux desde F-Droid.'
      },
      {
        problem: '«Unable to locate package nodejs»',
        fix: 'Falta actualizar la lista de paquetes: ejecuta `pkg update` y repite la instalación.'
      }
    ],
    verify: [
      '`node -v` muestra v20 o superior.',
      '`ffmpeg -version` y `git --version` responden sin errores.'
    ],
    tips: [
      'No uses `sudo` en Termux: ya eres el usuario y sobra.',
      'Copia y pega los comandos con una pulsación larga en la terminal.',
      'Si la descarga se corta, vuelve a ejecutar el mismo `pkg install`.',
      'Actualiza Termux cada tanto con `pkg update && pkg upgrade`.'
    ],
    task:
      'Ejecuta `node -v`, `git --version` y `ffmpeg -version` y anota el resultado de los tres.'
  },
  {
    title: 'Crear la carpeta de tu bot y ponerle nombre',
    tag: 'Tu proyecto',
    level: 'Principiante',
    duration: '15 min',
    goal:
      'Crear la carpeta donde vivirá todo el bot, darle un nombre propio y dejar el proyecto iniciado con su `package.json`.',
    requirements: [
      'Termux con Node.js y Git instalados (clase 2).',
      'El nombre que le vas a poner a tu bot.'
    ],
    steps: [
      {
        title: 'Elegir el nombre y crear la carpeta',
        body: [
          'El nombre de la carpeta debe ser corto, sin espacios y sin acentos.',
          'Ejemplo: si tu bot se llamará *MI BOT*, usa `mibot`.',
          '',
          '`cd ~`',
          '`mkdir mibot`',
          '`cd mibot`',
          '',
          '`pwd` debe mostrar algo como `/data/data/com.termux/files/home/mibot`.'
        ]
      },
      {
        title: 'Iniciar el proyecto con npm',
        body: [
          'Dentro de la carpeta del bot:',
          '',
          '`npm init -y`',
          '',
          'Eso crea `package.json`, la ficha de tu proyecto. Ábrelo con:',
          '',
          '`nano package.json`',
          '',
          'Cambia `"name": "mibot"` por el nombre real y `"description"` por una frase.',
          'Guarda con *Ctrl+O*, Enter, y sal con *Ctrl+X*.'
        ]
      },
      {
        title: 'Decirle a Node que use módulos modernos',
        body: [
          'Este curso usa `import` en lugar de `require`. Agrega esta línea dentro de',
          '`package.json`, al mismo nivel que `"name"`:',
          '',
          '`"type": "module",`',
          '',
          'También conviene definir el arranque:',
          '',
          '`"scripts": { "start": "node index.js" }`'
        ]
      },
      {
        title: 'Comprobar que el nombre quedó bien',
        body: [
          'Ejecuta:',
          '',
          '`npm run`',
          '',
          'Debe listar el script `start`. Y con:',
          '',
          '`node -e "console.log(require(\'./package.json\').name)"`',
          '',
          'verás el nombre de tu bot. Ese nombre lo usarás también en `config.js`.'
        ]
      }
    ],
    errors: [
      {
        problem: '«ENOENT: no such file or directory package.json»',
        fix: 'Estás fuera de la carpeta del bot. Ejecuta `cd ~/mibot` antes de cualquier comando.'
      },
      {
        problem: '«SyntaxError: Cannot use import statement outside a module»',
        fix: 'Falta `"type": "module"` en `package.json`; agrégalo y vuelve a arrancar.'
      }
    ],
    verify: [
      '`pwd` termina en la carpeta de tu bot.',
      '`package.json` tiene tu nombre y `"type": "module"`.'
    ],
    tips: [
      'No uses mayúsculas, espacios ni ñ en el nombre de la carpeta.',
      'Puedes renombrar el proyecto después, pero elige bien desde el inicio.',
      'Guarda `nano` con Ctrl+O siempre; Ctrl+X solo cierra.',
      'Si te pierdes, `pwd` te dice dónde estás y `ls` qué hay ahí.'
    ],
    task:
      'Crea tu carpeta, ejecuta `npm init -y` y personaliza `name`, `description` y `type` en `package.json`.'
  },
  {
    title: 'Ordenar el proyecto: carpetas plugins, lib, session y data',
    tag: 'Estructura',
    level: 'Principiante',
    duration: '15 min',
    goal:
      'Crear la estructura de carpetas que usará el bot desde el primer día, para que cada archivo tenga un lugar claro y no todo termine amontonado.',
    requirements: [
      'La carpeta del bot creada en la clase 3.'
    ],
    steps: [
      {
        title: 'Crear todas las carpetas de una vez',
        body: [
          'Dentro de la carpeta del bot:',
          '',
          '`mkdir -p plugins lib session data tmp`',
          '',
          'Cada una tiene un propósito fijo:',
          '',
          '▸ `plugins/` → tus comandos, uno por archivo.',
          '▸ `lib/` → utilidades compartidas (base de datos, mensajes, menús).',
          '▸ `session/` → las llaves de WhatsApp. *Privada*.',
          '▸ `data/` → base de datos y archivos guardados.',
          '▸ `tmp/` → logs y temporales que se pueden borrar.'
        ]
      },
      {
        title: 'Qué archivo va en cada carpeta',
        body: [
          'Esta es la regla que evita el desorden cuando el bot crece:',
          '',
          '▸ `plugins/` → `menu.js`, `ping.js`, `sticker.js`: un comando por archivo.',
          '▸ `lib/` → `database.js`, `functions.js`, `serialize.js`: código que usan varios comandos.',
          '▸ `data/` → `database.json`, logs y archivos que el bot guarda solo.',
          '▸ `session/` → llaves de WhatsApp. Se crea sola al vincular.',
          '▸ `tmp/` → descargas temporales. Se puede vaciar sin miedo.',
          '',
          'La raíz queda con `index.js`, `config.js`, `package.json` y `.gitignore`.',
          'En la clase 5 creas `config.js`; en la 6, las dependencias y el primer arranque.'
        ]
      },
      {
        title: 'Ignorar lo que no debe subirse a Git',
        body: [
          'Crea el archivo `.gitignore`:',
          '',
          '`nano .gitignore`',
          '',
          'Pega estas líneas y guarda:',
          '',
          '`node_modules/`',
          '`session/`',
          '`data/`',
          '`tmp/`',
          '`.env`'
        ]
      },
      {
        title: 'Comprobar la estructura',
        body: [
          'Ejecuta:',
          '',
          '`ls -la`',
          '',
          'Debes ver `package.json`, `.gitignore` y las cinco carpetas.',
          '',
          'Si quieres verlo como árbol:',
          '',
          '`pkg install -y tree && tree -L 1`'
        ]
      }
    ],
    errors: [
      {
        problem: '«Ya tenía archivos sueltos en la carpeta»',
        fix: 'Muévelos con `mv archivo destino/`. No borres nada hasta que el bot arranque.'
      },
      {
        problem: '«Git quiere subir session/»',
        fix: 'Falta la línea `session/` en `.gitignore`. Añádela antes del primer commit.'
      }
    ],
    verify: [
      '`ls` muestra plugins, lib, session, data y tmp.',
      '`.gitignore` incluye `session/`, `data/` y `.env`.'
    ],
    tips: [
      'Un archivo por comando evita conflictos cuando el proyecto crece.',
      'La carpeta `session/` es tan sensible como tu contraseña: nunca la compartas.',
      'Puedes agrupar plugins por categoría: `plugins/fun/`, `plugins/admin/`.',
      'Borra `tmp/` sin miedo: solo guarda logs.'
    ],
    task:
      'Crea la estructura completa, escribe tu `.gitignore` y muestra el resultado de `ls -la`.'
  },
  {
    title: 'config.js: nombre del bot, dueño y prefijo',
    tag: 'Configuración',
    level: 'Principiante',
    duration: '20 min',
    goal:
      'Centralizar en un solo archivo los datos que definen a tu bot: cómo se llama, quién es el dueño y con qué símbolos se activan los comandos.',
    requirements: [
      'Estructura de carpetas creada (clase 4).',
      'Tu número de teléfono personal, con código de país y sin espacios.'
    ],
    steps: [
      {
        title: 'Crear config.js',
        body: [
          '`nano config.js`',
          '',
          'Escribe un archivo como este (cambia los datos por los tuyos):',
          '',
          '`export default {`',
          '`  botName: "MI BOT",`',
          '`  version: "1.0.0",`',
          '`  owner: ["50300000000"],`',
          '`  prefix: [".", "#", "!"],`',
          '`  headerEmoji: "🤖"`',
          '`}`',
          '',
          'Guarda con Ctrl+O y sal con Ctrl+X.'
        ]
      },
      {
        title: 'El dueño eres tú: formato del número',
        body: [
          'El número va con código de país y sin `+`, sin espacios y sin guiones.',
          '',
          '▸ El Salvador: `50377778888`',
          '▸ México: `5215512345678`',
          '▸ Argentina: `5491123456789`',
          '',
          'Puedes poner varios dueños separados por coma. Ese número tendrá permisos',
          'de propietario: úsalo con responsabilidad.'
        ]
      },
      {
        title: 'Prefijos: cómo se activan los comandos',
        body: [
          'El prefijo es el símbolo antes del comando: `.menu`, `#menu`, `!menu`.',
          '',
          'Deja al menos dos para que la gente no se confunda, y recuerda que el',
          'prefijo también se puede cambiar luego con un comando de owner.',
          '',
          'Prueba que el archivo no tenga errores de sintaxis:',
          '',
          '`node -e "import(\'./config.js\').then(c => console.log(c.default.botName))"`'
        ]
      }
    ],
    errors: [
      {
        problem: '«SyntaxError: Unexpected token»',
        fix: 'Suele faltar una coma entre propiedades o una comilla. Revisa la línea que indica el error.'
      },
      {
        problem: 'El bot ignora mis comandos',
        fix: 'El prefijo que usas no está en el arreglo `prefix`, o el número dueño está mal escrito.'
      }
    ],
    verify: [
      '`node -e` imprime el nombre de tu bot.',
      'Sabes qué prefijos aceptará y cuál es tu número de owner.'
    ],
    tips: [
      'Nunca pongas tokens ni contraseñas en `config.js` si subes el proyecto a Git.',
      'Usa un número dedicado para el bot: así no arriesgas tu cuenta personal.',
      'El nombre del bot se muestra en los menús y en las firmas.',
      'Puedes añadir más campos luego (APIs, límites) sin romper nada.'
    ],
    task:
      'Crea tu `config.js` con nombre, versión, número de dueño y prefijos, y compruébalo con `node -e`.'
  },
  {
    title: 'Instalar dependencias y primer arranque',
    tag: 'Dependencias',
    level: 'Principiante',
    duration: '20 min',
    goal:
      'Instalar Baileys y las utilidades del bot, crear un `index.js` mínimo y ver por primera vez tu programa ejecutándose.',
    requirements: [
      'La carpeta del bot con `package.json` y estructura lista.'
    ],
    steps: [
      {
        title: 'Instalar Baileys y utilidades',
        body: [
          'Dentro de la carpeta del bot:',
          '',
          '`npm install https://github.com/Andresv27728/baileys-beta/archive/adf27e0cc3b7a82938cd4ae4a6eb9232a8e698c0.tar.gz fs-extra`',
          '',
          '▸ *yo-soy-yo-baileys*: la conexión con WhatsApp. Ese es el nombre con el',
          '  que se importa, pero *no está publicado en npm*: si escribes',
          '  `npm install yo-soy-yo-baileys` responde 404. Se instala con la URL de arriba.',
          '▸ *fs-extra*: leer y escribir archivos de forma cómoda.',
          '',
          'Si prefieres el paquete oficial de npm:',
          '',
          '`npm install baileys fs-extra`',
          '',
          'y entonces importas `from "baileys"` en lugar de `from "yo-soy-yo-baileys"`.',
          '',
          'La instalación tarda unos minutos. Al terminar aparece `node_modules/`.'
        ]
      },
      {
        title: 'Crear un index.js de prueba',
        body: [
          '`nano index.js`',
          '',
          'Pega esto para comprobar que todo carga:',
          '',
          '`import makeWASocket from "yo-soy-yo-baileys"`',
          '`console.log("Mi bot arrancó: listo para conectar")`',
          '`console.log(typeof makeWASocket)`',
          '',
          'Guarda y ejecuta `node index.js`. Debe imprimir el mensaje y `function`.'
        ]
      },
      {
        title: 'El atajo npm start',
        body: [
          'En `package.json` ya debería estar:',
          '',
          '`"scripts": { "start": "node index.js" }`',
          '',
          'Ahora arrancas el bot con:',
          '',
          '`npm start`',
          '',
          'Ese es el comando que usarás todos los días. Ctrl+C lo detiene.'
        ]
      }
    ],
    errors: [
      {
        problem: '«404 Not Found ... yo-soy-yo-baileys»',
        fix: 'Ese nombre no existe en npm. Instala con la URL de GitHub de la clase o usa `npm install baileys`.'
      },
      {
        problem: '«Cannot find package yo-soy-yo-baileys»',
        fix: 'Estás en otra carpeta o la instalación falló. Ejecuta `npm install` de nuevo dentro del proyecto.'
      },
      {
        problem: 'La instalación se queda pegada',
        fix: 'Cancela con Ctrl+C, revisa tu conexión y repite `npm install`.'
      }
    ],
    verify: [
      'Existe `node_modules/` y ya no da error de paquete faltante.',
      '`npm start` imprime tu mensaje de arranque.'
    ],
    tips: [
      'Nunca borres `package.json`: con él se reinstala todo.',
      'Si algo se rompe, `rm -rf node_modules && npm install` suele arreglarlo.',
      'Los mensajes de advertencia de npm no son errores: sigue adelante.',
      'Node 20 o superior evita muchos fallos de conectividad.'
    ],
    task:
      'Instala las dependencias, crea tu `index.js` de prueba y ejecuta `npm start` hasta ver el mensaje.'
  },
  {
    title: 'Vincular WhatsApp con código de 8 dígitos',
    tag: 'Vinculación',
    level: 'Principiante',
    duration: '25 min',
    goal:
      'Conectar tu número de WhatsApp al bot usando Pairing Code, guardar la sesión y entender por qué esa carpeta es intocable.',
    requirements: [
      'Número del bot listo y con WhatsApp activo.',
      'El bot arrancando con `npm start`.'
    ],
    steps: [
      {
        title: 'Abrir la conexión y pedir el código',
        body: [
          'En `index.js`, la conexión real se arma con:',
          '',
          '`const { state, saveCreds } = await useMultiFileAuthState("session")`',
          '`const sock = makeWASocket({ auth: state, printQRInTerminal: false })`',
          '',
          'Después pides el código de vinculación con el número del bot:',
          '',
          '`const code = await sock.requestPairingCode("50300000000")`',
          '',
          'La terminal imprime algo como `ABCD-1234`. Ese código dura pocos minutos.'
        ]
      },
      {
        title: 'Canjear el código en el teléfono',
        body: [
          'En el teléfono del bot:',
          '',
          '1. WhatsApp → Ajustes → *Dispositivos vinculados*.',
          '2. *Vincular un dispositivo* → *Vincular con número de teléfono*.',
          '3. Escribe el código de 8 dígitos que mostró la terminal.',
          '',
          'Cuando termine, la terminal muestra `BOT CONECTADO` y se crea `session/`.'
        ]
      },
      {
        title: 'Guardar la sesión y no volver a vincular',
        body: [
          'La carpeta `session/` contiene las llaves del dispositivo. Si la conservas,',
          'el bot arranca sin pedir código otra vez.',
          '',
          'Si la borras, tendrás que vincular de nuevo desde el teléfono.',
          '',
          '▸ Nunca la subas a GitHub.',
          '▸ Nunca la compartas con nadie.',
          '▸ Haz copia de seguridad privada.'
        ]
      }
    ],
    errors: [
      {
        problem: '«Código inválido o expirado»',
        fix: 'Pide uno nuevo con `requestPairingCode` y escríbelo rápido: caduca en minutos.'
      },
      {
        problem: 'Se desconecta al reiniciar',
        fix: 'Borra `session/` y vuelve a vincular; suele pasar al cambiar de número o de dispositivo.'
      }
    ],
    verify: [
      'La terminal muestra `BOT CONECTADO`.',
      'En WhatsApp aparece tu bot como dispositivo vinculado.'
    ],
    tips: [
      'El código se escribe sin guion, aunque se muestre con guion.',
      'Vincula desde el teléfono del número del bot, no desde el tuyo.',
      'Una sesión = un solo proceso abierto a la vez.',
      'Guarda `session/` en un lugar privado y cifrado.'
    ],
    task:
      'Vincula tu número con el código de 8 dígitos y confirma que aparece en Dispositivos vinculados.'
  },
  {
    title: 'index.js: la conexión que escucha mensajes',
    tag: 'Conexión',
    level: 'Intermedio',
    duration: '25 min',
    goal:
      'Escribir el archivo principal del bot: abrir la conexión, guardar credenciales y recibir los mensajes que llegan.',
    requirements: [
      'Conexión vinculada de la clase 7.',
      'Nociones básicas de JavaScript (variables y funciones).'
    ],
    steps: [
      {
        title: 'Preparar la sesión y la conexión',
        body: [
          '`nano index.js`',
          '',
          '`import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "yo-soy-yo-baileys"`',
          '`import { Boom } from "@hapi/boom"`',
          '',
          '`const { state, saveCreds } = await useMultiFileAuthState("session")`',
          '`const sock = makeWASocket({ auth: state, printQRInTerminal: false })`',
          '',
          '`sock.ev.on("creds.update", saveCreds)`',
          '',
          'Con eso la sesión se guarda sola cada vez que cambia.'
        ]
      },
      {
        title: 'Escuchar los mensajes',
        body: [
          'Agrega el evento principal:',
          '',
          '`sock.ev.on("messages.upsert", async ({ messages, type }) => {`',
          '`  if (type !== "notify") return`',
          '`  for (const raw of messages) {`',
          '`    if (!raw.message) continue`',
          '`    console.log("Mensaje nuevo de", raw.key.remoteJid)`',
          '`  }`',
          '`})`',
          '',
          'No respondas todavía: primero confirma que ves llegar mensajes.'
        ]
      },
      {
        title: 'Reconectar si se cae',
        body: [
          'WhatsApp corta la conexión cada cierto tiempo. Maneja el cierre:',
          '',
          '`sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {`',
          '`  if (connection === "close") {`',
          '`    const code = new Boom(lastDisconnect?.error)?.output?.statusCode`',
          '`    if (code !== DisconnectReason.loggedOut) start()`',
          '`  }`',
          '`})`',
          '',
          'Envuelve todo en una función `start()` para poder reiniciar sin duplicar.'
        ]
      }
    ],
    errors: [
      {
        problem: '«No llegan mensajes»',
        fix: 'El evento escucha `type === "notify"`; los mensajes viejos llegan como `append`.'
      },
      {
        problem: 'Se abre dos veces y se desconecta',
        fix: 'Llama `start()` una sola vez; si reconectas, cierra la conexión anterior.'
      }
    ],
    verify: [
      'Escribirle al bot imprime el chat en la terminal.',
      'Al reiniciar no pide código gracias a `session/`.'
    ],
    tips: [
      'Un `console.log` por mensaje es suficiente para depurar al inicio.',
      'Nunca proceses mensajes con `fromMe: true`: el bot se respondería a sí mismo.',
      'Guarda `creds.update` desde el primer día.',
      'Si la conexión se cae en bucle, revisa que no haya otra instancia abierta.'
    ],
    task:
      'Haz que la terminal imprima cada mensaje que recibe tu bot desde otro teléfono.'
  },
  {
    title: 'Leer el mensaje: texto, autor y chat',
    tag: 'Mensajes',
    level: 'Intermedio',
    duration: '22 min',
    goal:
      'Convertir el mensaje crudo de WhatsApp en datos útiles: quién lo envió, en qué chat, qué texto trae y si es un grupo.',
    requirements: [
      'El bot recibiendo mensajes (clase 8).'
    ],
    steps: [
      {
        title: 'Extraer el texto',
        body: [
          'Un mensaje puede traer el texto en varios sitios. Crea una función:',
          '',
          '`const texto = (msg) =>`',
          '`  msg.conversation ||`',
          '`  msg.extendedTextMessage?.text ||`',
          '`  msg.imageMessage?.caption || ""`',
          '',
          'Eso cubre texto normal, respuestas y pies de foto.'
        ]
      },
      {
        title: 'Saber quién escribe y dónde',
        body: [
          'Cada mensaje trae una `key`:',
          '',
          '`const chat = raw.key.remoteJid`',
          '`const autor = raw.key.participant || raw.key.remoteJid`',
          '',
          'Si `chat` termina en `@g.us`, es un grupo; si termina en `@s.whatsapp.net`,',
          'es un privado. El autor en grupos viene en `participant`.'
        ]
      },
      {
        title: 'Crear un objeto cómodo',
        body: [
          'Arma un objeto único para todos tus comandos:',
          '',
          '`const m = {`',
          '`  chat, autor, texto: texto(raw.message),`',
          '`  esGrupo: chat.endsWith("@g.us"),`',
          '`  responder: (t) => sock.sendMessage(chat, { text: t })`',
          '`}`',
          '',
          'Desde ahora tus plugins reciben `m` y no vuelven a tocar el mensaje crudo.'
        ]
      }
    ],
    errors: [
      {
        problem: '«El autor sale como el chat del grupo»',
        fix: 'En grupos usa `participant`; en privados, `remoteJid`.'
      },
      {
        problem: '«No lee las respuestas a mensajes»',
        fix: 'El texto de una respuesta está en `extendedTextMessage.text`.'
      }
    ],
    verify: [
      'La terminal imprime texto y autor correctos en grupo y en privado.',
      'Sabes distinguir un grupo de un privado por el JID.'
    ],
    tips: [
      'Nunca muestres el JID completo al usuario: feo y largo.',
      'Los stickers y audios no traen texto: trátalos aparte.',
      'Guarda el nombre visible con `pushName` si lo necesitas.',
      'Si el mensaje no tiene texto, ignóralo sin romper el bucle.'
    ],
    task:
      'Haz que tu bot imprima `autor: texto` en cada mensaje, tanto en grupo como en privado.'
  },
  {
    title: 'Tu primer comando: .ping',
    tag: 'Comandos',
    level: 'Intermedio',
    duration: '25 min',
    goal:
      'Crear tu primer comando real con respuesta automática y entender el ciclo completo: prefijo, nombre, función y envío.',
    requirements: [
      'Mensajes normalizados (clase 9).'
    ],
    steps: [
      {
        title: 'Detectar el prefijo y el comando',
        body: [
          'Dentro del evento de mensajes:',
          '',
          '`const PREFIJOS = [".", "#", "!"]`',
          '`const prefijo = PREFIJOS.find((p) => m.texto.startsWith(p))`',
          '`if (!prefijo) return`',
          '',
          '`const [comando, ...args] = m.texto.slice(prefijo.length).trim().split(/\\s+/)`',
          '',
          'Ahora `comando` es `ping` y `args` guarda lo que venga después.'
        ]
      },
      {
        title: 'Responder al comando ping',
        body: [
          '`if (comando.toLowerCase() === "ping") {`',
          '`  const inicio = Date.now()`',
          '`  await m.responder("🏓 Pong!")`',
          '`  console.log("Latencia:", Date.now() - inicio, "ms")`',
          '`  return`',
          '`}`',
          '',
          'Escribe `.ping` desde otro teléfono: el bot debe contestar al instante.'
        ]
      },
      {
        title: 'Separar el comando en su archivo',
        body: [
          'Crea `plugins/ping.js`:',
          '',
          '`export default {`',
          '`  name: "ping",`',
          '`  run: async (m) => m.responder("🏓 Pong desde mi bot")`',
          '`}`',
          '',
          'Y en `index.js` importa el plugin y ejecútalo cuando el nombre coincida.',
          'Así cada comando nuevo es un archivo y no un `if` gigante.'
        ]
      }
    ],
    errors: [
      {
        problem: 'El bot responde a sus propios mensajes',
        fix: 'Ignora los mensajes con `raw.key.fromMe === true`.'
      },
      {
        problem: '«comando is undefined»',
        fix: 'El mensaje no tenía texto o el prefijo no coincidía; valida antes de separar.'
      }
    ],
    verify: [
      '`.ping` responde en privado y en grupo.',
      'El comando vive en su propio archivo dentro de `plugins/`.'
    ],
    tips: [
      'El nombre del comando va en minúsculas siempre.',
      'Un `return` después de responder evita respuestas dobles.',
      'Mide la latencia: te avisa si el bot está lento.',
      'Pon un texto claro; nadie adivina qué hace el comando.'
    ],
    task:
      'Crea el comando `.ping` en su archivo y hazlo responder con un mensaje propio.'
  },
  {
    title: 'Comandos con argumentos y avisos de uso',
    tag: 'Comandos',
    level: 'Intermedio',
    duration: '25 min',
    goal:
      'Leer lo que el usuario escribe después del comando, validarlo y responder con un aviso claro cuando falta información.',
    requirements: [
      'Tu comando `.ping` funcionando (clase 10).'
    ],
    steps: [
      {
        title: 'Comando .saluda con nombre',
        body: [
          '`export default {`',
          '`  name: "saluda",`',
          '`  usage: "saluda <nombre>",`',
          '`  run: async (m, { args }) => {`',
          '`    const nombre = args.join(" ").trim()`',
          '`    if (!nombre) return m.responder("Uso: .saluda Ana")`',
          '`    return m.responder("👋 Hola, " + nombre + "!")`',
          '`  }`',
          '`}`',
          '',
          '`args.join(" ")` permite nombres con espacios.'
        ]
      },
      {
        title: 'Validar antes de ejecutar',
        body: [
          'Un comando que acepta números debe comprobar que lo sean:',
          '',
          '`const numero = Number(args[0])`',
          '`if (!Number.isFinite(numero)) return m.responder("❌ Escribe un número")`',
          '',
          'Regla de oro: si falta un dato o es inválido, explica cómo usarlo',
          'en lugar de fallar con un error técnico.'
        ]
      },
      {
        title: 'Responder citando el mensaje',
        body: [
          'Para que la respuesta se entienda en grupos:',
          '',
          '`await sock.sendMessage(m.chat, { text: "Listo" }, { quoted: m.raw })`',
          '',
          'Guardar `raw` en el objeto `m` te permite citar siempre el mensaje',
          'que activó el comando.'
        ]
      }
    ],
    errors: [
      {
        problem: '«args.join is not a function»',
        fix: '`args` es un arreglo; si lo reemplazaste por texto, usa `args` como arreglo.'
      },
      {
        problem: 'El comando confunde mayúsculas',
        fix: 'Normaliza el nombre con `.toLowerCase()` al compararlo.'
      }
    ],
    verify: [
      '`.saluda` sin nombre muestra el uso correcto.',
      '`.saluda Ana` responde con el nombre.'
    ],
    tips: [
      'Muestra siempre la sintaxis en el aviso de uso.',
      'Acepta tanto `@mención` como número cuando tenga sentido.',
      'No confíes en la entrada del usuario: valida todo.',
      'Respuestas cortas se leen mejor en el móvil.'
    ],
    task:
      'Escribe un comando con argumentos que valide la entrada y muestre su uso cuando falte algo.'
  },
  {
    title: 'Organizar comandos y menú automático',
    tag: 'Menú',
    level: 'Intermedio',
    duration: '25 min',
    goal:
      'Agrupar tus comandos por categorías y generar un menú que se actualice solo, sin listas escritas a mano que se queden viejas.',
    requirements: [
      'Dos o más comandos propios (clases 10 y 11).'
    ],
    steps: [
      {
        title: 'Cada plugin se describe solo',
        body: [
          'Agrega metadatos a cada archivo:',
          '',
          '`export default {`',
          '`  name: "ping",`',
          '`  category: "main",`',
          '`  desc: "Comprueba si el bot responde",`',
          '`  usage: "ping",`',
          '`  run: async (m) => m.responder("🏓 Pong")`',
          '`}`',
          '',
          'El menú leerá esos campos; ya no tendrás que escribir la lista a mano.'
        ]
      },
      {
        title: 'Cargar plugins automáticamente',
        body: [
          'Recorre la carpeta y registra cada archivo:',
          '',
          '`import fs from "node:fs"`',
          '`export const plugins = new Map()`',
          '',
          '`for (const archivo of fs.readdirSync("plugins")) {`',
          '`  if (!archivo.endsWith(".js")) continue`',
          '`  const plugin = (await import("./plugins/" + archivo)).default`',
          '`  plugins.set(plugin.name, plugin)`',
          '`}`',
          '',
          'Con eso, un archivo nuevo aparece en el menú sin tocar nada más.'
        ]
      },
      {
        title: 'Menú por categorías',
        body: [
          'Agrupa los plugins por `category` y muestra el conteo real:',
          '',
          '`main    · 3 comandos`',
          '`fun     · 5 comandos`',
          '`admin   · 4 comandos`',
          '',
          'Que el menú muestre solo comandos registrados evita prometer cosas',
          'que el bot no tiene. Si borras un plugin, desaparece del menú.'
        ]
      }
    ],
    errors: [
      {
        problem: 'El menú muestra comandos que ya no existen',
        fix: 'La lista está escrita a mano; genera el menú a partir de los plugins cargados.'
      },
      {
        problem: '«Cannot find module» al cargar',
        fix: 'La ruta del `import` debe ser relativa al archivo que la ejecuta.'
      }
    ],
    verify: [
      'Crear un plugin nuevo lo hace aparecer en el menú.',
      'El conteo de cada categoría coincide con los archivos reales.'
    ],
    tips: [
      'Nombra las categorías en minúsculas y sin espacios.',
      'El menú es la carta de presentación del bot: mantenlo ordenado.',
      'Añade una descripción corta a cada comando.',
      'Prueba el menú cada vez que agregues comandos.'
    ],
    task:
      'Haz que tu menú liste automáticamente todos los plugins cargados, con su categoría y su descripción.'
  },
  {
    title: 'Mantenerlo encendido: logs y reconexión',
    tag: 'Operación',
    level: 'Intermedio',
    duration: '20 min',
    goal:
      'Dejar el bot corriendo de forma estable en Termux: sin que Android lo mate, con logs legibles y reconexión automática.',
    requirements: [
      'Bot funcionando y vinculado.'
    ],
    steps: [
      {
        title: 'Wakelock y batería',
        body: [
          'Android duerme las apps en segundo plano. Para evitarlo:',
          '',
          '1. Desliza desde la izquierda en Termux → *Acquire wakelock*.',
          '2. Ajustes → Aplicaciones → Termux → Batería → *Sin restricciones*.',
          '',
          'Sin esto el bot muere a los minutos de apagar la pantalla.'
        ]
      },
      {
        title: 'Arrancar en segundo plano y con log',
        body: [
          'Desde la carpeta del bot:',
          '',
          '`nohup setsid node index.js > tmp/bot.log 2>&1 < /dev/null &`',
          '`echo $! > tmp/bot.pid`',
          '',
          'Ver el log:',
          '',
          '`tail -f tmp/bot.log`',
          '',
          'Detenerlo con `kill $(cat tmp/bot.pid)`, nunca matando todos los procesos de Node.'
        ]
      },
      {
        title: 'Reconexión automática',
        body: [
          'Si la conexión se cierra (código distinto de `loggedOut`), vuelve a llamar a',
          '`start()` tras unos segundos:',
          '',
          '`setTimeout(start, 3000)`',
          '',
          'Y registra cada intento en el log para saber si se cae seguido.'
        ]
      }
    ],
    errors: [
      {
        problem: 'El bot se apaga al bloquear el teléfono',
        fix: 'Falta el wakelock o la excepción de batería de Termux.'
      },
      {
        problem: '«Ya hay una instancia activa»',
        fix: 'Quedó un proceso viejo: búscalo con `ps` y ciérralo por su PID.'
      }
    ],
    verify: [
      'El bot sigue respondiendo con la pantalla apagada.',
      'El log crece y muestra los mensajes recibidos.'
    ],
    tips: [
      'Revisa el log antes de reiniciar: el error suele estar ahí.',
      'No uses dos procesos con la misma sesión.',
      'Rota los logs de vez en cuando para no llenar el almacenamiento.',
      'Un corte de internet no debe requerir volver a vincular.'
    ],
    task:
      'Deja el bot en segundo plano con log, bloquea el teléfono y comprueba que sigue respondiendo.'
  },
  {
    title: 'Subirlo a un VPS y dejarlo 24/7',
    tag: 'Servidor',
    level: 'Avanzado',
    duration: '30 min',
    goal:
      'Mudar el bot de Termux a un servidor Linux para que esté encendido siempre, con arranque automático y sin depender de tu teléfono.',
    requirements: [
      'Un VPS con Ubuntu o Debian (1 GB de RAM alcanza).',
      'Acceso SSH al servidor.'
    ],
    steps: [
      {
        title: 'Preparar el servidor',
        body: [
          'Conéctate por SSH y actualiza:',
          '',
          '`ssh usuario@IP_DEL_VPS`',
          '`sudo apt update && sudo apt upgrade -y`',
          '`sudo apt install -y nodejs npm git ffmpeg`',
          '',
          'Comprueba `node -v`: si es menor a 20, instala Node con `nvm` o el',
          'repositorio oficial de NodeSource.'
        ]
      },
      {
        title: 'Llevar el proyecto',
        body: [
          'Con Git (recomendado):',
          '',
          '`git clone URL_DE_TU_REPO mibot`',
          '`cd mibot && npm install`',
          '',
          'La carpeta `session/` no está en Git: cópiala por separado con',
          '`scp` o vuelve a vincular el número desde el VPS.'
        ]
      },
      {
        title: 'Mantenerlo vivo con PM2',
        body: [
          '`sudo npm install -g pm2`',
          '`pm2 start index.js --name mi-bot`',
          '`pm2 logs mi-bot`',
          '',
          'Para que arranque al reiniciar el servidor:',
          '',
          '`pm2 startup`',
          '`pm2 save`'
        ]
      }
    ],
    errors: [
      {
        problem: 'El bot se cae al cerrar la sesión SSH',
        fix: 'Lo arrancaste con `node` directo; usa PM2 o `nohup` para que sobreviva.'
      },
      {
        problem: '«EADDRINUSE» o dos instancias',
        fix: 'PM2 ya lo tenía corriendo: revisa `pm2 list` y borra el duplicado.'
      }
    ],
    verify: [
      '`pm2 status` muestra el bot en línea.',
      'El bot responde aunque cierres la terminal SSH.'
    ],
    tips: [
      'Un VPS pequeño (1 vCPU, 1 GB) sobra para un bot normal.',
      'Abre solo el puerto SSH y usa contraseñas largas o claves.',
      'Configura alertas de disco: los logs y stickers lo llenan rápido.',
      'Haz copia de `session/` y `data/` antes de mudarte.'
    ],
    task:
      'Sube tu bot a un VPS, arráncalo con PM2 y comprueba que sigue en línea tras cerrar SSH.'
  },
  {
    title: 'Seguridad: sesión, dueño y secretos',
    tag: 'Seguridad',
    level: 'Avanzado',
    duration: '20 min',
    goal:
      'Proteger el bot de los errores más comunes: sesión filtrada, comandos peligrosos abiertos a todos y claves escritas en el código.',
    requirements: [
      'El bot funcionando en Termux o VPS.'
    ],
    steps: [
      {
        title: 'La sesión es la llave de tu WhatsApp',
        body: [
          'Quien tenga `session/` puede controlar la cuenta del bot.',
          '',
          '▸ Nunca la subas a Git.',
          '▸ Nunca la envíes por chat.',
          '▸ Si se filtró, cierra la sesión desde el teléfono y vuelve a vincular.',
          '',
          'Haz copias cifradas y guárdalas fuera del servidor.'
        ]
      },
      {
        title: 'Comandos peligrosos solo para el dueño',
        body: [
          'Comandos como `eval`, `exec`, `restart` o `broadcast` deben comprobar',
          'el número del dueño antes de ejecutarse:',
          '',
          '`if (!isOwner(m.autor)) return m.responder("Solo el dueño")`',
          '',
          'No confíes en que el usuario "no lo va a usar": cualquiera puede intentarlo.'
        ]
      },
      {
        title: 'Claves fuera del código',
        body: [
          'Los tokens de APIs van en un archivo `.env`, nunca en `config.js`:',
          '',
          '`OPENAI_API_KEY=...`',
          '`WEATHER_KEY=...`',
          '',
          'Carga ese archivo al arrancar y añade `.env` a `.gitignore`.',
          'Si una clave se publicó, revócala y genera otra.'
        ]
      }
    ],
    errors: [
      {
        problem: 'Subiste `session/` a GitHub por error',
        fix: 'Borra el repositorio, cierra la sesión desde WhatsApp, genera una nueva y vuelve a subir sin esa carpeta.'
      },
      {
        problem: 'Cualquiera usa `eval`',
        fix: 'El comando no comprueba permisos. Añade la validación de dueño antes de ejecutar.'
      }
    ],
    verify: [
      '`.gitignore` contiene `session/` y `.env`.',
      'Un usuario normal recibe un rechazo al intentar un comando de owner.'
    ],
    tips: [
      'Menos comandos peligrosos, menos riesgo.',
      'Revisa `git status` antes de cada commit.',
      'Cambia el número de dueño solo desde el código o con un comando protegido.',
      'Un bot comprometido puede perder la cuenta: la seguridad no es opcional.'
    ],
    task:
      'Revisa tu `.gitignore`, mueve las claves a `.env` y prueba que un usuario normal no puede usar un comando de dueño.'
  },
  {
    title: 'Publicar, actualizar y respaldar tu bot',
    tag: 'Mantenimiento',
    level: 'Avanzado',
    duration: '25 min',
    goal:
      'Dejar tu bot en un repositorio propio, con versiones claras, actualizaciones sin perder datos y respaldos que te salven de un desastre.',
    requirements: [
      'El bot terminado y funcionando.',
      'Cuenta de GitHub (o el servicio Git que prefieras).'
    ],
    steps: [
      {
        title: 'Crear el repositorio',
        body: [
          'Dentro del proyecto:',
          '',
          '`git init`',
          '`git add .`',
          '`git commit -m "Mi bot: primera versión"`',
          '`git remote add origin URL_DEL_REPO`',
          '`git push -u origin main`',
          '',
          'Antes del `add`, confirma con `git status` que `session/` no aparece.'
        ]
      },
      {
        title: 'Versionar los cambios',
        body: [
          'Cuando agregues un comando:',
          '',
          '1. Sube `version` en `package.json` (1.0.1, 1.1.0...).',
          '2. Prueba el bot.',
          '3. `git add . && git commit -m "Agrega comando saluda"`.',
          '4. `git push`.',
          '',
          'Mensajes claros te permiten volver atrás si algo se rompe.'
        ]
      },
      {
        title: 'Respaldar datos y sesión',
        body: [
          'Copia `session/` y `data/` con fecha:',
          '',
          '`tar -czf respaldo-$(date +%F).tar.gz session data`',
          '',
          'Guarda el archivo fuera del servidor. Para actualizar el bot en otra',
          'máquina: `git pull`, `npm install` y reiniciar con PM2.'
        ]
      }
    ],
    errors: [
      {
        problem: 'Perdiste los datos al actualizar',
        fix: 'No había respaldo de `data/`. Restaura la copia y evita sobrescribir esa carpeta.'
      },
      {
        problem: '«Updates were rejected» al hacer push',
        fix: 'El remoto tiene cambios: haz `git pull --rebase` y vuelve a subir.'
      }
    ],
    verify: [
      'El repositorio no contiene `session/` ni `.env`.',
      'Tienes un respaldo con fecha de `session/` y `data/`.'
    ],
    tips: [
      'Sube una versión nueva por cada cambio importante.',
      'Nunca reescribas la historia de un repositorio público.',
      'Documenta en el README cómo arrancar y cómo actualizar.',
      'Un respaldo que nunca probaste no es un respaldo: restáuralo una vez.'
    ],
    task:
      'Sube tu bot a un repositorio propio, crea un respaldo con fecha y documenta en el README cómo arrancarlo.'
  }
]
