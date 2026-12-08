# ANTO en macOS

1. Descomprime la carpeta completa. Instala Python 3.12 de https://www.python.org/downloads/macos/ si te falta.
2. Abre Abrir-Mac.command. La primera vez necesita internet para preparar las dependencias. Si Finder no lo abre, revisa el script y desde Terminal escribe bash seguido de un espacio, arrastra el archivo a la ventana y pulsa Intro.
3. Mantén Terminal abierto. Visita http://127.0.0.1:8765 y entra en Horarios. Para detener usa Control + C.
4. Guarda un tema, fecha, horas y dudas. Exportar .ics crea una copia para Calendario, sin sincronización. La agenda vive en este navegador y proyecto. No está incluida en las copias de seguridad del servidor.
5. Configura Gemini o Groq para las explicaciones. Preparar repaso abre un borrador con ANTO. Adjunta el material compatible antes de enviar. Solo envía apuntes que quieras compartir con el proveedor.
6. El modelo editable se importa en Blender desde frontend/public/assets/anto.glb. El script scripts/tutor.py lo regenera con Blender 4.3.2. No necesitas Blender ni Node para abrir la aplicación.
