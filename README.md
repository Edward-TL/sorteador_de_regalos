# Sorteador de regalos

Agrega a las personas y escribe el nombre y la cantidad de cada regalo. La
cantidad predeterminada es 1. Cuando el total de unidades iguale el número de
personas, puedes sortear y abrir las cajas para revelar los premios.

**Volver a sortear** conserva las personas y regalos y genera cajas cerradas.
**Empezar con las mismas personas** conserva los nombres y permite cargar
otros regalos. El navegador conserva los datos y las cajas abiertas al
recargar la página.

## Ejecutar localmente

Con Node.js 24 LTS, ejecuta `npm ci` y `npm start`. La app se sirve en
[localhost:3000](http://localhost:3000). Para correr las pruebas, ejecuta
`npm test`.

## Render

El archivo `render.yaml` configura un servicio web gratuito de Node con
`npm ci` como comando de compilación, `npm start` como comando de inicio
y `/healthz` como ruta de salud. Para desplegar el Blueprint desde GitHub,
la integración de Render debe tener acceso a este repositorio privado.
La aplicación tiene una URL pública de Render y guarda los datos de cada
sorteo en el navegador que lo realiza.
