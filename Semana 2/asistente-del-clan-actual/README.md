# Asistente del Clan

Aplicación educativa con tres pestañas: chat real de OpenRouter, IA responsable y matriz de evaluación editable. Tema oscuro de desarrollo web.

## Chat y seguridad

- Configura `OPENROUTER_API_KEY` en los secretos del servidor de Lovable Cloud; nunca en archivos del navegador ni en variables `VITE_*`.
- El navegador llama a funciones del servidor. El servidor valida el modelo y el costo de entrada/salida antes de cada envío a OpenRouter.
- Solo se permite `nvidia/nemotron-3.5-lightning:free`. Sin fallback ni rutas de pago.
- Preguntas: 2.000 caracteres. Respuestas: 8.000 caracteres y hasta 1.800 tokens. Historial: máximo 10 mensajes relevantes incluida la consulta actual.
- Límites: 20 consultas por sesión y 5 por minuto móvil, mediante cookie HttpOnly y contador atómico del servidor. Los intentos enviados al proveedor cuentan aunque fallen. Las consultas sensibles no se envían ni consumen cuota.
- Las conversaciones permanecen en memoria del navegador; el servidor guarda solo contadores y tiempos. La sesión termina al cerrar la sesión del navegador o caduca tras 24 horas. Nueva conversación no reinicia los límites.
- La anonimización reduce datos personales pero no garantiza eliminarlos todos. OpenRouter y sus proveedores reciben los mensajes anonimizados; no envíes información sensible.
- Los documentos y puntuaciones iniciales son ficticios/ilustrativos. La derivación al coach permanece simulada, sin envío real.

## Ejecutar y probar

`bun install`, `bun run dev`, `bun run test`. El chat necesita Lovable Cloud y su clave configurada. Publica para llevar la configuración del servidor al sitio publicado.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
