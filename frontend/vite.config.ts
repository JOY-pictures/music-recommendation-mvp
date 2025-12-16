import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Получите ваш публичный домен из ошибки
const PUBLIC_HOST = 'devotedly-perpetual-squirrelfish.cloudpub.ru';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // 🟢 ДОБАВЛЯЕМ КОНФИГУРАЦИЮ СЕРВЕРА
  server: {
    // 1. Позволяет принимать подключения с внешних IP (не только localhost)
    host: '0.0.0.0',

    // 2. Разрешаем домен, с которого идет перенаправление
    allowedHosts: [
      PUBLIC_HOST,
      'localhost', // Сохраняем доступ с localhost
      '127.0.0.1'
    ],
    port: 5173, // Убедитесь, что порт правильный
  }
})
