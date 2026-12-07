import config from '../config.js'

const BOX = '━'.repeat(27)
const THIN = '─'.repeat(26)

export const LESSONS = [
  {
    title: 'Cómo funciona BOTCRAFT LEGACY por dentro',
    tag: 'Arquitectura',
    level: 'Principiante',
    duration: '15 min',
    goal:
      'Entender qué es el bot, de qué está hecho y qué pasa exactamente cuando escribes un comando. Sin esto, cualquier error posterior parece magia negra.',
    requirements: [
      'Ninguno. Esta clase es teórica y sirve de base para las demás.'
    ],
    steps: [
      {
        title: 'Baileys es el motor, no el bot',
        body: [
          'El bot no usa la API oficial de WhatsApp ni un navegador con WhatsApp Web.',
          'Usa *Baileys*, una librería que habla el protocolo de WhatsApp multi-dispositivo',
          'igual que lo haría un teléfono vinculado.',
          '',
          'Por eso el bot se vincula como un dispositivo más: no necesitas dejar el teléfono',
          'encendido con la pantalla abierta ni escanear nada cada vez que arranca.'
        ]
      },
      {
        title: 'Qué pasa desde que escribes #menu',
        body: [
          '1. WhatsApp entrega el mensaje a la sesión del bot (carpeta `session/`).',
          '2. `main.js` mantiene la conexión y recibe el evento `messages.upsert`.',
          '3. `handler.js` decide si es comando: mira el prefijo (!, /, ., #), el permiso',
          '   (owner, mod, premium, usuario) y el cooldown del plugin.',
          '4. Se busca el plugin por nombre o alias en `plugins/`.',
          '5. Se ejecuta `run(m, contexto)` y el plugin responde con `m.reply()`.',
          '',
          'Si algo falla en el paso 3 casi siempre es permiso o prefijo; si falla en el 5,',
          'es el plugin concreto y el log lo dice con su nombre.'
        ]
      },
      {
        title: 'Las carpetas que debes conocer',
        body: [
          '▸ `plugins/` → un archivo por comando, agrupados por categoría.',
          '▸ `lib/` → utilidades: menú, stickers, descargas, base de datos, clases.',
          '▸ `session/` → tus llaves de WhatsApp. *Nunca* se comparte.',
          '▸ `data/` → base de datos JSON y banner del menú.',
          '▸ `tmp/` → logs y archivos temporales.',
          '▸ `config.js` → número, owner, prefijos, APIs y opciones de vinculación.'
        ]
      }
    ],
    errors: [
      {
        problem: '«El bot no responde a mi comando»',
        fix: 'Casi siempre falta el prefijo o el plugin existe pero está desactivado con #plugins.'
      },
      {
        problem: '«Se desconecta solo»',
        fix: 'Hay otra instancia usando la misma sesión. Una sesión = un proceso.'
      }
    ],
    verify: [
      'Puedes explicar en una frase qué hace la carpeta `session/`.',
      'Sabes que los comandos se cargan desde `plugins/` y no están escritos en `main.js`.'
    ],
    tips: [
      'Los plugins se recargan solos: si editas uno, guarda y prueba sin reiniciar.',
      'Un comando que responde tarde casi siempre está esperando una API externa.',
      'El log es tu mejor amigo: dice el plugin y la línea exacta del fallo.',
      'Cambiar prefijo no es cosmético: `#ping` y `.ping` entran por el mismo camino.'
    ],
    task:
      'Abre la carpeta `plugins/` y elige un comando. Lee su archivo y escribe debajo qué hace `run()` en una línea.'
  },
  {
    title: 'Preparar el entorno: teléfono, Termux o VPS',
    tag: 'Preparación',
    level: 'Principiante',
    duration: '20 min',
    goal:
      'Elegir dónde va a vivir el bot y dejarlo listo para que aguante días encendido sin morir por el ahorro de batería.',
    requirements: [
      'Un teléfono Android (Termux) o una VPS Linux con Ubuntu/Debian.',
      'Número de WhatsApp dedicado para el bot (recomendado, no obligatorio).',
      'Conexión estable.'
    ],
    steps: [
      {
        title: 'Requisitos reales que sí importan',
        body: [
          '▸ *Node.js 20 o superior* (el bot usa módulos ESM modernos).',
          '▸ *1 GB de RAM libre*: con 512 MB el proceso muere al convertir stickers.',
          '▸ *2 GB de almacenamiento*: node_modules + ffmpeg pesan cerca de 500 MB.',
          '▸ *Git* y *ffmpeg* instalados.',
          '',
          'Un teléfono Android de gama media corre el bot perfectamente. Una VPS de',
          '1 vCPU y 1 GB de RAM también, y es más estable para 24/7.'
        ]
      },
      {
        title: 'Desactivar el ahorro de batería en Android',
        body: [
          'Android mata procesos en segundo plano aunque estén con `nohup`.',
          '',
          'Haz esto antes de arrancar el bot:',
          '1. Ajustes → Batería → *sin restricciones* para Termux.',
          '2. Ajustes → Aplicaciones → Termux → Batería → *Sin restricciones*.',
          '3. En Termux: desliza desde la izquierda → *Acquire wakelock*.',
          '',
          'Sin el wakelock, Termux muere a los pocos minutos de apagar la pantalla.'
        ]
      },
      {
        title: 'Cuenta dedicada: por qué conviene',
        body: [
          'El bot se vincula como un dispositivo de tu cuenta. Si lo banean por spam',
          'o por usar comandos de descarga masiva, se lleva la cuenta contigo.',
          '',
          'Recomendación de la academia: usa un número aparte, con su propio perfil,',
          'y guarda tu cuenta personal lejos del bot.'
        ]
      }
    ],
    errors: [
      {
        problem: '«Termux se cierra solo»',
        fix: 'Falta el wakelock y la excepción de batería. Repite los 3 pasos de la clase.'
      },
      {
        problem: '«npm install se queda sin memoria»',
        fix: 'Cierra WhatsApp, Chrome y demás apps. En Android, 1 GB libre es el mínimo real.'
      }
    ],
    verify: [
      'Termux tiene la excepción de batería activada.',
      'Tienes al menos 2 GB libres (`df -h` en Termux).'
    ],
    tips: [
      'Un cargador conectado no evita que Android mate el proceso: el wakelock sí.',
      'Deja el teléfono con 20% o más antes de arrancar el bot: si se apaga, la sesión puede corromperse.',
      'En VPS, 1 GB de RAM funciona, pero 2 GB te dan margen para stickers y descargas.',
      'Nunca uses tu número personal para experimentos de spam o descargas masivas.'
    ],
    task:
      'Escribe `df -h` en Termux y anota cuánto espacio libre te queda. Si es menos de 2 GB, libera espacio antes de instalar.'
  },
  {
    title: 'Instalar Termux bien (y no desde Play Store)',
    tag: 'Instalación',
    level: 'Principiante',
    duration: '25 min',
    goal:
      'Tener un Termux funcional y actualizado, con almacenamiento compartido, sabiendo por qué la versión de Play Store rompe Node.js.',
    requirements: [
      'Teléfono Android 8 o superior.',
      'Permiso para instalar APK de F-Droid.'
    ],
    steps: [
      {
        title: 'El problema de Play Store',
        body: [
          'La versión de Termux en Play Store está *abandonada* desde hace años.',
          'Su repositorio de paquetes apunta a servidores viejos y su versión de',
          '`nodejs` no compila con las dependencias actuales.',
          '',
          'Síntoma típico: `pkg install nodejs` falla con errores de red o instala',
          'Node 18 y luego `npm install` revienta con módulos nativos.',
          '',
          'Solución: instala desde *F-Droid* o desde el GitHub oficial de Termux.'
        ]
      },
      {
        title: 'Instalación desde F-Droid',
        body: [
          '1. Abre `https://f-droid.org` en el navegador del teléfono.',
          '2. Descarga e instala F-Droid.',
          '3. Dentro de F-Droid busca *Termux* y pulsa Instalar.',
          '4. *Desinstala* primero cualquier Termux de Play Store antes de abrir el nuevo.',
          '',
          'Si vienes de Play Store y no desinstalas, los paquetes quedan mezclados',
          'y ninguna instalación posterior funciona bien.'
        ]
      },
      {
        title: 'Primer arranque y actualización',
        body: [
          'Abre Termux y ejecuta:',
          '',
          '`pkg update -y`',
          '`pkg upgrade -y`',
          '',
          'Repite `pkg update -y` hasta que diga que no hay actualizaciones.',
          'Concede los permisos cuando pregunte (tecla y, Enter).'
        ]
      },
      {
        title: 'Acceso al almacenamiento',
        body: [
          'Opcional pero útil para descargar archivos desde el teléfono:',
          '',
          '`termux-setup-storage`',
          '',
          'Acepta el permiso. Aparecerá la carpeta `~/storage` con tus Descargas.'
        ]
      }
    ],
    errors: [
      {
        problem: '«pkg install falla con 403 o 404»',
        fix: 'Estás en el Termux de Play Store. Desinstala e instala el de F-Droid.'
      },
      {
        problem: '«No aparece Termux en F-Droid»',
        fix: 'Actualiza el índice de F-Droid en Ajustes → Repositorios → Actualizar.'
      }
    ],
    verify: [
      '`pkg update -y` termina sin errores.',
      '`echo $PREFIX` muestra una ruta de Termux (`/data/data/com.termux/...`).'
    ],
    tips: [
      'Si ya tenías paquetes instalados en el Termux de Play Store, no intentes migrarlos: reinstala limpio.',
      'Añade el repositorio de F-Droid con índice actualizado; si no, verás versiones viejas.',
      'El atajo de teclado de Termux: volumen abajo + Q abre el teclado extendido con Ctrl y flechas.',
      'Mantén Termux actualizado cada mes: `pkg upgrade -y` evita fallos raros de compilación.'
    ],
    task:
      'Comparte en el grupo una captura de `pkg update -y` terminando sin errores (tapa tu ruta si quieres).'
  },
  {
    title: 'Node.js, Git y ffmpeg sin pelearse con los repositorios',
    tag: 'Instalación',
    level: 'Principiante',
    duration: '25 min',
    goal:
      'Dejar Node 20+, Git y ffmpeg funcionando, con las versiones correctas verificadas una por una.',
    requirements: ['Termux actualizado de la clase 3.'],
    steps: [
      {
        title: 'Instalar los tres paquetes',
        body: [
          'En Termux:',
          '',
          '`pkg install -y nodejs-lts git ffmpeg`',
          '',
          '`nodejs-lts` trae Node 20 o 22 según el momento. `ffmpeg` se usa para',
          'convertir stickers y audio; sin él, `#sticker` y `#sa` fallan.'
        ]
      },
      {
        title: 'Verificar versiones (no adivines)',
        body: [
          '`node -v` → debe decir *v20* o superior.',
          '`npm -v` → debe decir *10* o superior.',
          '`git --version` → cualquiera reciente.',
          '`ffmpeg -version` → primera línea con la versión.',
          '',
          'Si `node -v` dice v16 o v18, el bot no va a arrancar: actualiza con',
          '`pkg upgrade -y nodejs-lts`.'
        ]
      },
      {
        title: 'Si ffmpeg no aparece',
        body: [
          'A veces el paquete se instala pero el binario no queda en PATH.',
          '',
          '`which ffmpeg`',
          '`pkg reinstall ffmpeg`',
          '',
          'El bot también trae `ffmpeg-static` dentro de `node_modules`, así que',
          'aunque el del sistema falte, `#sticker` puede funcionar igual.'
        ]
      }
    ],
    errors: [
      {
        problem: '«Bad CPU type» o errores de compilación',
        fix: 'Termux de arquitectura incorrecta (32 bits). Instala la versión arm64 desde F-Droid.'
      },
      {
        problem: '«npm: command not found» tras instalar nodejs',
        fix: 'Cierra y vuelve a abrir Termux para recargar el PATH.'
      }
    ],
    verify: [
      '`node -v` muestra v20 o superior.',
      '`ffmpeg -version` responde con una versión.',
      '`git --version` responde.'
    ],
    tips: [
      'Node 24 funciona, pero si ves errores de módulos nativos, baja a Node 20 LTS.',
      '`nodejs` y `nodejs-lts` no conviven: instala solo uno.',
      'Si `ffmpeg -version` funciona pero el bot dice que no lo encuentra, reinicia Termux para refrescar PATH.',
      'Guarda la salida de estas versiones: la vas a necesitar cuando reportes un fallo.'
    ],
    task:
      'Pega en el grupo la salida de `node -v` y `ffmpeg -version` de tu Termux.'
  },
  {
    title: 'Clonar el repositorio y entender la estructura',
    tag: 'Instalación',
    level: 'Principiante',
    duration: '30 min',
    goal:
      'Tener el proyecto descargado, saber qué hay en cada carpeta y cómo se conecta `index.js` con `main.js`, `handler.js` y `plugins/`.',
    requirements: ['Git instalado (clase 4).', 'La URL del repositorio oficial del proyecto.'],
    steps: [
      {
        title: 'Clonar',
        body: [
          '`git clone <url-del-repositorio> botcraft`',
          '`cd botcraft`',
          '',
          'Si el repositorio es privado, configura tu cuenta de GitHub o descarga',
          'el ZIP y descomprímelo con `unzip archivo.zip`.'
        ]
      },
      {
        title: 'Mapa del proyecto',
        body: [
          '▸ `index.js` → punto de entrada, lee argumentos (--pairing, --qr, --reset).',
          '▸ `main.js` → conexión con Baileys, reconexión y vinculación.',
          '▸ `handler.js` → detecta comandos, permisos y cooldowns.',
          '▸ `config.js` → toda la configuración central.',
          '▸ `plugins/` → los comandos, en subcarpetas por categoría.',
          '▸ `lib/` → lógica reutilizable (menú, stickers, clases, descargas).',
          '▸ `test/smoke.js` → pruebas offline del proyecto.'
        ]
      },
      {
        title: 'Un plugin, tres campos obligatorios',
        body: [
          'Todo plugin exporta un objeto con:',
          '',
          '▸ `name` → nombre del comando.',
          '▸ `category` → debe existir en `lib/plugins.js` o no se carga.',
          '▸ `run(m, ctx)` → la función que responde.',
          '',
          'Opcionales útiles: `alias`, `desc`, `usage`, `cooldown`, `owner`, `admin`.'
        ]
      },
      {
        title: 'Actualizar sin perder nada',
        body: [
          '`git pull`',
          '',
          'Tus datos (`session/`, `data/`) están en `.gitignore`, así que no se',
          'sobrescriben con las actualizaciones.'
        ]
      }
    ],
    errors: [
      {
        problem: '«git: command not found»',
        fix: '`pkg install -y git`.'
      },
      {
        problem: '«fatal: could not read Username»',
        fix: 'El repo es privado y no tienes credenciales. Usa un token de GitHub o el ZIP.'
      }
    ],
    verify: [
      'Estás dentro de la carpeta del bot.',
      '`ls` muestra `config.js`, `main.js`, `plugins` y `lib`.'
    ],
    tips: [
      'Antes de crear un plugin, busca si ya existe uno parecido y cópialo: ahorra la mitad del trabajo.',
      'El nombre del archivo no importa; lo que manda es el campo `name` del plugin.',
      'Si tu categoría no existe en `lib/plugins.js`, el plugin no se carga y el log lo dice.',
      'Haz `git status` antes de tocar nada: así sabes exactamente qué cambiaste.'
    ],
    task:
      'Abre `plugins/main/ping.js` y copia en el grupo la línea donde se usa `m.reply`.'
  },
  {
    title: 'npm install: dependencias nativas sin errores',
    tag: 'Instalación',
    level: 'Intermedio',
    duration: '30 min',
    goal:
      'Instalar todas las dependencias entendiendo cuáles compilan código nativo y cómo resolver los fallos típicos de sharp, ffmpeg-static y node-webpmux.',
    requirements: ['Proyecto clonado (clase 5).', 'Node 20+ (clase 4).'],
    steps: [
      {
        title: 'Instalar',
        body: [
          'Dentro de la carpeta del bot:',
          '',
          '`npm install`',
          '',
          'Puede tardar entre 3 y 15 minutos en Termux. No cierres la app: si se corta,',
          'vuelve a ejecutarlo (npm reutiliza lo descargado).'
        ]
      },
      {
        title: 'Las tres dependencias problemáticas',
        body: [
          '▸ `sharp` → procesa imágenes. Necesita `python`, `make` y `clang` en Android.',
          '▸ `ffmpeg-static` → descarga un binario de ffmpeg. Si falla, instala ffmpeg del sistema.',
          '▸ `node-webpmux` → escribe los metadatos de los stickers. Suele compilar sin drama.',
          '',
          'Si `sharp` falla:',
          '`pkg install -y python make clang`',
          '`npm install`'
        ]
      },
      {
        title: 'Comprobar que todo cargó',
        body: [
          '`npm test`',
          '',
          'Son pruebas offline: no necesitan WhatsApp ni internet. Deben pasar todas.',
          'Si pasan, el bot puede cargar plugins y utilidades correctamente.'
        ]
      }
    ],
    errors: [
      {
        problem: '«gyp ERR! stack Error: not found: make»',
        fix: '`pkg install -y make` y repite `npm install`.'
      },
      {
        problem: '«ENOSPC: no space left on device»',
        fix: 'Libera espacio: `pkg clean` y borra descargas viejas.'
      },
      {
        problem: '«Killed» a mitad de la instalación',
        fix: 'Falta RAM: cierra apps y vuelve a ejecutar `npm install`.'
      }
    ],
    verify: ['`npm test` termina sin fallos.', 'La carpeta `node_modules` existe y no está vacía.'],
    tips: [
      'Si cortas la instalación, vuelve a lanzar `npm install`: no empieza de cero.',
      '`npm install --omit=dev` ahorra espacio, pero algunas herramientas de prueba dejan de funcionar.',
      'Nunca borres `package-lock.json` para “arreglar” algo: cambia versiones y rompe lo que ya funcionaba.',
      'En Android, instalar con el cargador conectado no ayuda; lo que ayuda es cerrar apps y liberar RAM.'
    ],
    task:
      'Ejecuta `npm test` y comparte el número de comprobaciones correctas que te salió.'
  },
  {
    title: 'Configurar número, owner y prefijos',
    tag: 'Configuración',
    level: 'Intermedio',
    duration: '25 min',
    goal:
      'Dejar la configuración lista para que el bot sepa con qué número vincularse, quién manda y cómo se le habla.',
    requirements: ['Dependencias instaladas (clase 6).'],
    steps: [
      {
        title: 'El archivo .env',
        body: [
          '`cp .env.example .env`',
          '`nano .env`',
          '',
          'Variables importantes:',
          '▸ `BOT_NUMBER` → número del bot, con código de país y sin +.',
          '▸ `OWNER_NUMBER` → tu número, el que tendrá permisos totales.',
          '▸ `PREFIX` → prefijos aceptados, por defecto `!/. #`.',
          '▸ `BOT_NAME` → nombre visible en los menús.'
        ]
      },
      {
        title: 'Owner y permisos',
        body: [
          'El owner puede usar todo: `#setbanner`, `#plugins`, `#reset`, `#owner`.',
          'Si tu número no está en `OWNER_NUMBER`, el bot te tratará como usuario normal',
          'y los comandos de owner te responderán «solo el propietario».',
          '',
          'Después de cambiar el número, reinicia el bot para que relea el `.env`.'
        ]
      },
      {
        title: 'Base de datos de ajustes',
        body: [
          'Los ajustes en caliente (prefijo, banner, welcome, antilink) se guardan en',
          '`data/database.json`. Ese archivo se crea solo la primera vez.',
          '',
          'Si borras `data/`, el bot vuelve a los valores por defecto pero no pierde',
          'la sesión de WhatsApp (esa vive en `session/`).'
        ]
      }
    ],
    errors: [
      {
        problem: '«El bot se vincula pero no reconoce al owner»',
        fix: '`OWNER_NUMBER` debe ir sin + ni espacios: `50312345678`.'
      },
      {
        problem: '«Cambié el prefijo y nada»',
        fix: 'Se lee al arrancar. Reinicia o usa `#setprefix` para cambiarlo en caliente.'
      }
    ],
    verify: [
      '`.env` existe y tiene tu número.',
      '`#owner` te muestra tu perfil (eso confirma que te reconoce como owner).'
    ],
    tips: [
      'Edita `.env` con `nano` y guarda con Ctrl+O, Enter, Ctrl+X.',
      'Puedes poner varios owners separados por coma en `OWNER_NUMBER`.',
      'El prefijo `#` es el que usa la academia en todos sus ejemplos: dejarlo activo evita confusiones.',
      'Si cambias `BOT_NAME`, reinicia para que menús, clases y stickers usen el nombre nuevo.'
    ],
    task:
      'Configura tu `.env`, reinicia el bot y comprueba que `#owner` responde con tu perfil.'
  },
  {
    title: 'Vinculación con Pairing Code de 8 dígitos',
    tag: 'Conexión',
    level: 'Intermedio',
    duration: '35 min',
    goal:
      'Vincular el bot a tu WhatsApp entendiendo por qué a veces sale 428 o 429 y cómo evitarlo sin borrar la sesión.',
    requirements: ['Configuración lista (clase 7).', 'El teléfono con la cuenta de WhatsApp a mano.'],
    steps: [
      {
        title: 'Arrancar en modo vinculación',
        body: [
          '`npm start`',
          '',
          'En la consola aparece un *código de 8 dígitos*. También se abre un panel',
          'en el puerto 3000 con el mismo código, por si prefieres verlo en el navegador.',
          '',
          'El código caduca a los 60 segundos. Ten el teléfono listo *antes* de pedirlo.'
        ]
      },
      {
        title: 'En el teléfono, en orden',
        body: [
          '1. WhatsApp → Ajustes → *Dispositivos vinculados*.',
          '2. *Vincular un dispositivo*.',
          '3. *Vincular con número de teléfono*.',
          '4. Escribe los 8 dígitos tal cual, sin guiones ni espacios.',
          '',
          'Si el teléfono dice «no se pudo vincular», no vuelvas a pedir código de inmediato:',
          'WhatsApp cuenta los intentos y responde 429.'
        ]
      },
      {
        title: 'Los errores de la vinculación, explicados',
        body: [
          '▸ *428 Connection Terminated* → hay dos procesos usando la misma sesión.',
          '▸ *429 rate-overlimit* → demasiados códigos seguidos. Espera ~1 hora.',
          '▸ *401 Connection Failure* → la sesión quedó inválida; hay que revincular.',
          '▸ *Nada aparece* → `BOT_NUMBER` vacío o mal escrito.',
          '',
          'El bot ya detecta los 429 y aplica su propio cooldown: si te avisa que esperes,',
          'esperar de verdad es lo que funciona.'
        ]
      },
      {
        title: 'Después de vincular',
        body: [
          'La carpeta `session/` se llena con las credenciales. A partir de ahí ya puedes',
          'arrancar sin modo vinculación: el bot se reconecta solo.',
          '',
          'Haz un respaldo inmediato: `tar czf respaldo-session.tar.gz session`'
        ]
      }
    ],
    errors: [
      {
        problem: '«El código es rechazado una y otra vez»',
        fix: 'Caducó (más de 60 s) o WhatsApp ya limitó los intentos. Espera y pide uno nuevo.'
      },
      {
        problem: '«Dice vinculado pero el bot sigue pidiendo código»',
        fix: 'Mataste el proceso antes de que terminara el handshake. Deja que logre "BOT CONECTADO".'
      }
    ],
    verify: ['El log muestra `BOT CONECTADO` y tu nombre de cuenta.', '`#ping` responde desde el teléfono.'],
    tips: [
      'El código de 8 dígitos se escribe sin espacios; WhatsApp lo rechaza si agregas guiones.',
      'Vincula con el teléfono cerca y buena señal: un corte a mitad del handshake deja 401.',
      'No cierres la terminal mientras diga “iniciando sesión”: espera el `BOT CONECTADO`.',
      'Cada vinculación exitosa invalida las anteriores: si vinculaste dos veces, la primera sesión muere.'
    ],
    task:
      'Vincula el bot, envía `#ping` y guarda el respaldo de `session/` en un lugar seguro.'
  },
  {
    title: 'Primeros comandos y anatomía de un comando',
    tag: 'Uso',
    level: 'Principiante',
    duration: '20 min',
    goal:
      'Manejar prefijos, argumentos y respuestas citadas, y saber leer el menú para no perderse entre 190 comandos.',
    requirements: ['Bot conectado (clase 8).'],
    steps: [
      {
        title: 'El menú como mapa',
        body: [
          '▸ `#menu` → menú completo con todas las categorías.',
          '▸ `#menu stickers` → solo esa categoría.',
          '▸ `#menu all` → todo en un solo bloque, útil para buscar.',
          '',
          'Cada línea muestra el comando y una descripción corta. Los corchetes',
          'indican argumentos opcionales.'
        ]
      },
      {
        title: 'Prefijos y argumentos',
        body: [
          'Los prefijos por defecto son `!`, `/`, `.` y `#`. Cualquiera funciona:',
          '`#ping` y `.ping` hacen lo mismo.',
          '',
          'Argumentos: `#dado 3 20` → 3 dados de 20 caras.',
          'El primer argumento suele ser la cantidad y el segundo una opción.'
        ]
      },
      {
        title: 'Comandos que necesitan respuesta citada',
        body: [
          'Varios comandos trabajan sobre el mensaje al que respondes:',
          '`#sticker`, `#sa`, `#hd`, `#upscale`, `#toimg`, `#take`, `#vv`.',
          '',
          'Si los envías sin responder a nada, el bot te muestra las instrucciones',
          'en vez de fallar.'
        ]
      },
      {
        title: 'Comandos de control',
        body: [
          '▸ `#ping` → latencia y estado.',
          '▸ `#plugins` → activar/desactivar comandos.',
          '▸ `#owner` → perfil del propietario.',
          '▸ `#report` → reportar un fallo.'
        ]
      }
    ],
    errors: [
      {
        problem: '«Escribo el comando y no pasa nada»',
        fix: 'Falta el prefijo, o el comando está desactivado con #plugins.'
      },
      {
        problem: '«Dice que falta un argumento»',
        fix: 'Revisa `#usage` en el menú: el orden de los argumentos importa.'
      }
    ],
    verify: ['`#menu` muestra las 10 categorías.', '`#menu stickers` responde solo con esa categoría.'],
    tips: [
      'Escribe `#menu all` una vez y usa la búsqueda del chat para encontrar comandos.',
      'Los comandos con respuesta citada son los más útiles: sticker, hd y vv trabajan así.',
      '`#plugins` te muestra qué está activo; si algo no responde, revisa primero ahí.',
      'No satures un grupo con comandos: el cooldown existe para que WhatsApp no te limite.'
    ],
    task:
      'Prueba tres comandos de categorías distintas (una herramienta, un juego y uno de grupo) y anota cuál te sorprendió.'
  },
  {
    title: 'Stickers, stickers con audio y conversión',
    tag: 'Stickers',
    level: 'Intermedio',
    duration: '35 min',
    goal:
      'Crear stickers estáticos y animados, agregarles audio y entender los límites reales de WhatsApp.',
    requirements: ['ffmpeg instalado (clase 4).', 'Bot conectado.'],
    steps: [
      {
        title: '#sticker',
        body: [
          'Responde a una imagen o a un video corto con `#sticker`.',
          '',
          '▸ Imagen → sticker estático WebP 512×512.',
          '▸ Video → sticker animado, máximo 7 segundos.',
          '▸ Se recorta al centro para no deformar la imagen.'
        ]
      },
      {
        title: '#sa: sticker con sonido de verdad',
        body: [
          '✿ *Video*: responde al video con `#sa` y sale el sticker animado con el audio del video',
          'incrustado: suena al tocarlo, no son dos mensajes.',
          '',
          '✿ *Imagen*: responde a la imagen con `#sa` y el bot abre una sesión de 90 segundos.',
          'Después responde a un *audio* o *nota de voz* con `#sa` y une ambos en un solo sticker.',
          '',
          '`#sa Pack|Autor` cambia el nombre del paquete y `#sa cancel` cierra la sesión.',
          '',
          'El audio se corta a 10 segundos y el sticker debe pesar menos de 1 MB: son los límites',
          'que WhatsApp acepta para que reproduzca el sonido.'
        ]
      },
      {
        title: 'Límites que no se pueden saltar',
        body: [
          '▸ Duración: 7 s máximo para el sticker.',
          '▸ Peso: hasta 1 MB es lo seguro.',
          '▸ Dimensiones: 512×512.',
          '▸ Audio: se manda como nota de voz Ogg/Opus.',
          '',
          'Si el video es más largo, recórtalo antes o el bot cortará los primeros segundos.'
        ]
      },
      {
        title: 'Otros comandos del paquete',
        body: [
          '▸ `#toimg` → sticker a imagen PNG.',
          '▸ `#take` → cambia el nombre del paquete y del autor del sticker.',
          '▸ `#attp` → texto a sticker con fondo transparente.',
          '▸ `#brat` → sticker estilo brat.'
        ]
      }
    ],
    errors: [
      {
        problem: '«#sticker dice que el archivo es muy grande»',
        fix: 'Recorta el video o baja la resolución antes de enviarlo.'
      },
      {
        problem: '«El sticker sale en blanco»',
        fix: 'El video original usaba un códec raro. Conviértelo a MP4 H.264 primero.'
      },
      {
        problem: '«#sa no manda audio»',
        fix: 'El video no tenía pista de audio. Prueba con otro archivo.'
      }
    ],
    verify: ['Puedes crear un sticker desde una foto.', 'El sticker de #sa se reproduce con su nota de voz.'],
    tips: [
      'Recorta el video a 6 segundos antes de enviarlo: así el sticker no pierde el final.',
      'Los stickers con fondo transparente se ven mejor sobre cualquier tema de WhatsApp.',
      'Si el sticker sale pixelado, el origen era de baja resolución: usa `#hd` primero y luego `#sticker`.',
      'Guarda tus stickers en un paquete propio con `#take` para encontrarlos después.'
    ],
    task:
      'Crea un sticker con `#sticker` y otro con `#sa`. Guarda los dos en tu colección y compara.'
  },
  {
    title: 'Descargas y APIs: cómo funcionan y por qué fallan',
    tag: 'Descargas',
    level: 'Intermedio',
    duration: '30 min',
    goal:
      'Usar los comandos de descarga sabiendo de dónde salen los datos y qué hacer cuando una fuente se cae.',
    requirements: ['Bot conectado con internet.'],
    steps: [
      {
        title: 'Qué descarga el bot',
        body: [
          '▸ `#play` / `#ytmp3` → audio de YouTube.',
          '▸ `#ytmp4` / `#video` → video de YouTube.',
          '▸ `#tiktok`, `#instagram`, `#facebook` → video de esas redes.',
          '▸ `#pinterest`, `#img` → imágenes.'
        ]
      },
      {
        title: 'La cadena de la descarga',
        body: [
          'Casi todas pasan por una API pública intermedia (no por el sitio original).',
          'En `config.js` hay una lista de instancias de respaldo: si la primera falla,',
          'el bot prueba la siguiente.',
          '',
          'Eso explica el comportamiento típico: un comando funciona hoy y mañana falla',
          'porque la instancia murió. No es un bug del bot, es la API.'
        ]
      },
      {
        title: 'Cómo diagnosticar',
        body: [
          '1. Prueba otro comando de descarga. Si ninguno funciona, es tu internet.',
          '2. Si solo falla uno, la API de ese sitio cambió.',
          '3. Revisa el log: el error real casi siempre aparece ahí.',
          '',
          'Cuando una instancia cae definitivamente, se cambia la lista en `config.js`.',
          'Ese es el mantenimiento real de esta categoría.'
        ]
      },
      {
        title: 'Buenas prácticas',
        body: [
          '▸ No descargues en masa: WhatsApp puede limitar la cuenta.',
          '▸ Usa enlaces públicos.',
          '▸ Respeta derechos de autor y no revendas contenido.'
        ]
      }
    ],
    errors: [
      {
        problem: '«Todos los comandos de descarga fallan»',
        fix: 'Puede ser bloqueo de red del hosting. Prueba desde otra conexión.'
      },
      {
        problem: '«Dice que el video pesa demasiado»',
        fix: 'YouTube limita tamaño en móvil; usa `#ytmp3` para audio o pide calidad menor.'
      }
    ],
    verify: ['Al menos un comando de descarga funciona.', 'Sabes dónde está la lista de instancias en config.js.'],
    tips: [
      'Prueba la descarga en privado antes de usarla en grupos grandes.',
      'Si un enlace de YouTube es privado o tiene restricción de edad, ninguna API lo resolverá.',
      'Los audios llegan como archivo, no como nota de voz: eso es normal.',
      'Cuando una instancia falla siempre, cámbiala en `config.js` y prueba con `node -e` antes de reiniciar.'
    ],
    task:
      'Descarga una canción con `#play` y explica en el grupo qué pasó si falló (¿tu red o la API?).'
  },
  {
    title: 'Personalizar el menú y el banner',
    tag: 'Personalización',
    level: 'Avanzado',
    duration: '30 min',
    goal:
      'Cambiar el aspecto del menú: banner pegado al mensaje, prefijo, nombre del bot y presentación por categorías.',
    requirements: ['Permisos de owner.', 'Una imagen lista para el banner.'],
    steps: [
      {
        title: '#setbanner',
        body: [
          'Responde a una imagen con `#setbanner`. Esa imagen queda guardada en',
          '`data/banner.jpg` y se pega al menú como vista previa del enlace',
          '(`externalAdReply`), en la misma burbuja que el menú.',
          '',
          '`#setbanner off` la quita y el menú vuelve a ser solo texto.'
        ]
      },
      {
        title: 'Cómo está armado el menú',
        body: [
          '`lib/menu.js` genera el texto: encabezado, datos del bot, una caja por',
          'categoría con su contador, la guía rápida y el pie.',
          '',
          '`plugins/main/menu.js` lo envía y le adjunta el banner con `bannerContext()`.',
          'Si editas el diseño, hazlo en `lib/menu.js` y los tres tipos de menú',
          '(general, categoría y all) quedan actualizados.'
        ]
      },
      {
        title: 'Ajustar nombre y prefijo',
        body: [
          '`#setprefix !` cambia el prefijo en caliente.',
          '`BOT_NAME` en `.env` cambia el nombre que aparece en todos los textos.',
          '',
          'El nombre también se usa en las clases, los stickers y los reportes.'
        ]
      }
    ],
    errors: [
      {
        problem: '«El banner no aparece»',
        fix: 'La imagen debe ser JPG/PNG y pesar poco; si WhatsApp no genera la vista previa, prueba con otra.'
      },
      {
        problem: '«#setbanner dice que no soy owner»',
        fix: 'Tu número no está en `OWNER_NUMBER`. Edita `.env` y reinicia.'
      }
    ],
    verify: ['`#menu` muestra la imagen pegada al mensaje.', '`#setprefix !` te responde confirmando.'],
    tips: [
      'El banner ideal es horizontal 1280×720: WhatsApp recorta los verticales.',
      'Un banner de más de 300 KB hace que el menú tarde en cargar la vista previa.',
      'Si cambias el diseño del menú, revisa los tres modos: general, categoría y all.',
      'Los emojis en el menú no son decoración: separan visualmente las categorías en pantallas pequeñas.'
    ],
    task:
      'Diseña un banner de 1280×720 con el nombre del bot y colócalo con `#setbanner`.'
  },
  {
    title: 'Administración de grupos: antilink, antispam y warns',
    tag: 'Grupos',
    level: 'Avanzado',
    duration: '30 min',
    goal:
      'Moderar grupos sin arruinar la conversación: activar antilink, controlar spam, expulsar y advertir con criterio.',
    requirements: ['El bot debe ser administrador del grupo.'],
    steps: [
      {
        title: 'El bot como administrador',
        body: [
          'Para expulsar, silenciar o cerrar el grupo, el bot necesita ser admin.',
          'Si no lo es, los comandos responden con error de permisos.',
          '',
          'Añádelo al grupo y promotionalo tú mismo con `#promote @bot`.'
        ]
      },
      {
        title: 'Antilink y antispam',
        body: [
          '▸ `#antilink on` → borra enlaces de invitación a otros grupos.',
          '▸ `#antispam on` → limita mensajes repetidos.',
          '▸ `#welcome on` → mensaje de bienvenida a nuevos miembros.',
          '',
          'Los ajustes se guardan por grupo en `data/database.json`, así que cada',
          'grupo puede tener reglas distintas.'
        ]
      },
      {
        title: 'Advertir antes de expulsar',
        body: [
          '▸ `#warn @usuario` → suma una advertencia.',
          '▸ `#warns` → consulta las advertencias.',
          '▸ `#unwarn @usuario` → limpia una.',
          '',
          'La costumbre sana: 3 avisos, luego expulsión. Expulsar sin avisar rompe grupos.'
        ]
      },
      {
        title: 'Herramientas de moderación',
        body: [
          '▸ `#kick @usuario` → expulsar (responde a su mensaje).',
          '▸ `#mute` / `#unmute` → cerrar o abrir el grupo.',
          '▸ `#delete` → borrar el mensaje respondido.',
          '▸ `#tagall` → mencionar a todos con moderación.'
        ]
      }
    ],
    errors: [
      {
        problem: '«No puedo expulsar a nadie»',
        fix: 'El bot no es admin o el usuario también es admin.'
      },
      {
        problem: '«Antilink banea a quien no debe»',
        fix: 'Revisa si el mensaje contenía un enlace de invitación real; ajusta a modo aviso.'
      }
    ],
    verify: ['`#antilink on` responde confirmando el cambio.', '`#warn` a un miembro suma 1 en `#warns`.'],
    tips: [
      'Prueba cada regla en un grupo de prueba antes de activarla en uno real.',
      'Antilink sin aviso previo genera enojos: anuncia las reglas al activarlo.',
      'Los admins no deberían ser afectados por antilink; revisa que el bot los detecte bien.',
      'Un bot que expulsa por error pierde el grupo: empieza con avisos, luego sanciones.'
    ],
    task:
      'Activa antilink y antispam en un grupo de prueba con un amigo y verifica que un enlace de invitación sea borrado.'
  },
  {
    title: 'Sesión segura, respaldos y migración a VPS',
    tag: 'Seguridad',
    level: 'Avanzado',
    duration: '35 min',
    goal:
      'Proteger `session/`, respaldarla correctamente y mover el bot de teléfono a VPS sin volver a vincular.',
    requirements: ['Bot ya vinculado (clase 8).', 'Opcional: una VPS.'],
    steps: [
      {
        title: 'Qué hay en session/',
        body: [
          '`session/creds.json` y las llaves Signal. Con esos archivos cualquiera',
          'puede actuar como tu dispositivo en WhatsApp.',
          '',
          '▸ Nunca los subas a GitHub (`.gitignore` ya lo excluye).',
          '▸ Nunca los envíes por chat, ni siquiera "para probar".',
          '▸ Si sospechas un robo: WhatsApp → Dispositivos vinculados → cerrar sesión.',
          '   Eso invalida el bot, pero protege tu cuenta.'
        ]
      },
      {
        title: 'Respaldo correcto',
        body: [
          '`tar czf respaldo-session.tar.gz session`',
          '',
          'Guarda ese archivo fuera del teléfono (nube, PC). Restaurar es tan simple como:',
          '`tar xzf respaldo-session.tar.gz`',
          '',
          'Haz respaldo *antes* de actualizar el bot y *después* de vincular.'
        ]
      },
      {
        title: 'Migrar a VPS sin revincular',
        body: [
          '1. Instala Node 20+, git y ffmpeg en la VPS.',
          '2. Clona el proyecto y ejecuta `npm install`.',
          '3. Copia `session/` y `data/` desde tu teléfono (scp, rsync o Git privado).',
          '4. Arranca sin `--pairing`: debe reconectar directo.',
          '',
          'Ojo: solo un proceso por sesión. Apaga el bot del teléfono antes de arrancar el de la VPS.'
        ]
      },
      {
        title: 'Buenas prácticas de seguridad',
        body: [
          '▸ Usa un usuario Linux sin privilegios para el bot.',
          '▸ Revisa los logs por actividad extraña.',
          '▸ No instales plugins de fuentes desconocidas: pueden leer `session/`.'
        ]
      }
    ],
    errors: [
      {
        problem: '«Restauré el respaldo y no conecta»',
        fix: 'Restauraste dentro de otra carpeta o falta `creds.json`. Revisa la ruta.'
      },
      {
        problem: '«401 justo después de migrar»',
        fix: 'El teléfono seguía con la sesión vieja abierta: un solo dispositivo por sesión.'
      }
    ],
    verify: [
      'Tienes un `respaldo-session.tar.gz` y sabrías restaurarlo.',
      'Entiendes que `session/` no se comparte nunca.'
    ],
    tips: [
      'Haz respaldo antes de cada actualización: `git pull` no toca `session/`, pero un error humano sí.',
      'Nombra los respaldos con fecha: `respaldo-session-2026-12-07.tar.gz`.',
      'Cierra la sesión desde WhatsApp solo si sospechas que te robaron el teléfono o la sesión.',
      'Un respaldo que nunca probaste restaurar no es un respaldo: pruébalo una vez.'
    ],
    task:
      'Crea el respaldo hoy y guárdalo en otro dispositivo. Mañana verifica que el archivo sigue ahí.'
  },
  {
    title: 'Dejarlo 24/7 con PM2 o Docker',
    tag: 'Producción',
    level: 'Avanzado',
    duration: '35 min',
    goal:
      'Dejar el bot corriendo solo, que se reinicie si cae y sobreviva al reinicio del servidor.',
    requirements: ['VPS con Ubuntu/Debian o Docker instalado.', 'Proyecto funcionando en la VPS.'],
    steps: [
      {
        title: 'PM2 paso a paso',
        body: [
          '`npm install -g pm2`',
          '`pm2 start index.js --name botcraft`',
          '`pm2 save`',
          '`pm2 startup`',
          '',
          '`pm2 startup` imprime un comando que debes ejecutar como root para que PM2',
          'arranque al encender la máquina. Copiarlo tal cual es parte del proceso.'
        ]
      },
      {
        title: 'Docker, si prefieres contenedores',
        body: [
          '`docker compose up -d --build`',
          '`docker compose logs -f`',
          '',
          'El contenedor monta `session/` y `data/` como volúmenes, así que sobrevive',
          'a reconstrucciones. Nunca dejes la sesión dentro de la imagen.'
        ]
      },
      {
        title: 'Vigilar que siga vivo',
        body: [
          '`pm2 status` → debe decir *online*.',
          '`pm2 logs botcraft --lines 50` → últimos eventos.',
          '`pm2 restart botcraft` → reinicio limpio tras cambiar config.',
          '',
          'Un bot sano no debería reiniciarse más de una o dos veces al día.'
        ]
      },
      {
        title: 'Errores clásicos en producción',
        body: [
          '▸ *428* → dos procesos con la misma sesión. `pm2 list` y deja uno.',
          '▸ *429* → pediste códigos de más. Espera, no borres la sesión.',
          '▸ *401* → sesión inválida, revincular.',
          '▸ *Se queda sin RAM* → limita ffmpeg y evita descargas simultáneas.'
        ]
      }
    ],
    errors: [
      {
        problem: '«PM2 se reinicia en bucle»',
        fix: 'Mira `pm2 logs`: casi siempre es un `.env` mal puesto o falta `npm install`.'
      },
      {
        problem: '«El bot muere cada cierto tiempo»',
        fix: 'Revisa RAM con `free -h`; probablemente una descarga grande se la comió.'
      }
    ],
    verify: ['`pm2 status` muestra online.', 'Reinicias la VPS y el bot vuelve solo.'],
    tips: [
      'PM2 guarda la lista de procesos; `pm2 save` después de cada cambio evita sorpresas al reiniciar.',
      'Configura logs con rotación: `pm2 install pm2-logrotate` evita llenar el disco.',
      'Docker y PM2 a la vez es pedir problemas: elige uno.',
      'Monitorea RAM y CPU la primera semana; ahí se ve si el servidor se queda corto.'
    ],
    task:
      'Si tienes VPS: instala PM2, guarda el arranque y prueba `reboot` para confirmar que el bot vuelve.'
  },
  {
    title: 'El repositorio: estrella, forks y reportar fallos',
    tag: 'Comunidad',
    level: 'Principiante',
    duration: '15 min',
    goal:
      'Apoyar el proyecto de la forma que realmente ayuda: estrella, fork, reporte claro y aporte sin romper nada.',
    requirements: ['Cuenta de GitHub.'],
    steps: [
      {
        title: 'Dejar la estrella',
        body: [
          'Entra al repositorio oficial y pulsa *Star* (⭐).',
          '',
          'Sirve para que el proyecto aparezca en búsquedas y para que el autor',
          'sepa cuánta gente lo usa. Es gratis y toma un segundo.',
          '',
          'La URL del repositorio te la da el owner con `#owner` o aparece en el menú.'
        ]
      },
      {
        title: 'Fork y aportes',
        body: [
          '1. Pulsa *Fork* para tener tu copia.',
          '2. Crea una rama: `git checkout -b mejora-menu`.',
          '3. Haz cambios pequeños y con sentido.',
          '4. Ejecuta `npm test` antes de subir.',
          '5. Abre un Pull Request explicando qué y por qué.'
        ]
      },
      {
        title: 'Cómo reportar un fallo que se pueda arreglar',
        body: [
          'Un buen reporte incluye:',
          '▸ Qué comando usaste y con qué archivo.',
          '▸ Qué esperabas y qué pasó.',
          '▸ El error del log (sin datos personales).',
          '▸ Tu versión de Node y si es Termux o VPS.',
          '',
          '«No funciona» no se puede arreglar. Con esos datos, sí.'
        ]
      }
    ],
    errors: [
      {
        problem: '«Mi PR se cerró sin explicación»',
        fix: 'Suele ser por cambios enormes o sin `npm test`. PRs pequeños y probados entran mejor.'
      }
    ],
    verify: ['Dejaste la estrella en el repositorio.', 'Sabes describir un fallo con log y versión.'],
    tips: [
      'Una estrella tarda un segundo y es lo que más ayuda al proyecto.',
      'Al reportar, nunca pegues tu `creds.json` ni tu número completo.',
      'Un fork sirve para experimentar sin miedo: rompe ahí, no en tu bot principal.',
      'Los PR pequeños y con `npm test` aprobado se revisan mucho más rápido.'
    ],
    task:
      'Deja la ⭐ en el repositorio y comparte esta clase con alguien que quiera aprender a montar su bot.'
  }
].map((lesson, index) => ({ ...lesson, number: index + 1 }))

export const totalLessons = LESSONS.length

const dayNumber = (date = new Date()) => Math.floor(date.getTime() / 86400000)

export const lessonIndexForDate = (date = new Date()) => {
  const index = dayNumber(date) % LESSONS.length
  return index < 0 ? index + LESSONS.length : index
}

export const getTodayLesson = (date = new Date()) => {
  const index = lessonIndexForDate(date)
  return { index, number: index + 1, total: LESSONS.length, lesson: LESSONS[index] }
}

export const getLesson = (number) => {
  const index = Number(number) - 1
  if (!Number.isInteger(index) || index < 0 || index >= LESSONS.length) return null
  return { index, number: index + 1, total: LESSONS.length, lesson: LESSONS[index] }
}

const dayName = (date = new Date()) =>
  ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][date.getDay()]

const rule = (title) => `╭─〔 ${title} 〕${'─'.repeat(Math.max(2, 22 - title.length))}`
const boxed = (lines) => [`╰${THIN}`, ...lines.map((line) => `│ ${line}`)]

export const buildLessonHeader = ({ number, total }, date = new Date()) => [
  `╭${BOX}╮`,
  '┃ 🎓 *BOTCRAFT ACADEMY*',
  `┃ 📚 Clase ${number}/${total} · ${dayName(date)}`,
  `╰${BOX}╯`
]

export const buildLessonMessage = ({ index = getTodayLesson(), date = new Date() } = {}) => {
  const { number, total, lesson } = index
  const head = [
    ...buildLessonHeader({ number, total }, date),
    '',
    `*${lesson.title}*`,
    lesson.tag ? `_${lesson.tag} · ${lesson.level} · ${lesson.duration}_` : ''
  ]

  const goal = lesson.goal ? ['🎯 *OBJETIVO*', lesson.goal, ''] : []

  const requirements = lesson.requirements?.length
    ? [rule('📋 NECESITAS'), ...boxed(lesson.requirements), '']
    : []

  const steps = []
  ;(lesson.steps || []).forEach((step, i) => {
    steps.push(`*${i + 1}. ${step.title}*`, ...step.body, '')
  })

  const tips = lesson.tips?.length ? [rule('💡 CONSEJOS'), ...boxed(lesson.tips), ''] : []

  const errors = lesson.errors?.length
    ? [
        rule('⚠️ ERRORES COMUNES'),
        ...boxed(
          lesson.errors.flatMap(({ problem, fix }) => [`▸ ${problem}`, `   ↳ ${fix}`])
        ),
        ''
      ]
    : []

  const verify = lesson.verify?.length ? [rule('✅ COMPRUEBA'), ...boxed(lesson.verify), ''] : []

  return [
    ...head,
    '',
    ...goal,
    ...requirements,
    rule('🛠️ PASOS'),
    '╰' + THIN,
    '',
    ...steps,
    ...tips,
    ...errors,
    ...verify,
    rule('📝 TAREA'),
    ...boxed(String(lesson.task || '').split('\n')),
    '',
    `${config.headerEmoji} *${config.botName}* • academia · #clase ${number} video para el tutorial`
  ]
    .filter((line) => line !== undefined)
    .join('\n')
}

/**
 * Divide la clase en mensajes de tamaño cómodo para WhatsApp.
 */
export const buildLessonMessages = (options = {}) => {
  const full = buildLessonMessage(options)
  const CHUNK = 3800
  if (full.length <= CHUNK) return [full]

  const lines = full.split('\n')
  const parts = []
  let current = ''
  for (const line of lines) {
    if ((current + line).length > CHUNK) {
      parts.push(current.trimEnd())
      current = ''
    }
    current += `${line}\n`
  }
  if (current.trim()) parts.push(current.trimEnd())
  return parts.map((part, i) => (i ? `_(continúa ${i + 1}/${parts.length})_\n\n${part}` : part))
}

export const buildLessonList = () =>
  [
    `╭${BOX}╮`,
    `┃ 🎓 *BOTCRAFT ACADEMY*`,
    `┃ 📚 ${LESSONS.length} clases especializadas`,
    `╰${BOX}╯`,
    '',
    ...LESSONS.map(
      (lesson, index) =>
        `${String(index + 1).padStart(2, '0')}. *${lesson.title}*${lesson.tag ? `\n    _${lesson.tag} · ${lesson.duration}_` : ''}`
    ),
    '',
    '▸ *#clase* → clase de hoy',
    '▸ *#clase 4* → clase concreta',
    '▸ *#clase 4 video* → video de esa clase'
  ].join('\n')
