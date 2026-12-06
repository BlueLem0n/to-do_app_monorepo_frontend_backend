//import { defineConfig } from "vite";
//import react from "@vitejs/plugin-react";
//
//// Прокси: все запросы на /api фронт пересылает на бэкенд (FastAPI).
//// Так браузер думает, что бэк на том же адресе, и CORS не нужен.
//export default defineConfig({
//  plugins: [react()],
//  server: {
//    port: 5173,
//    proxy: {
//      "/api": "http://127.0.0.1:8000",
//    },
//  },
//});
