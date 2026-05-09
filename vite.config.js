import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/main.jsx'],
            refresh: true,
        }),
        react({
            // This is the key - disable Fast Refresh temporarily
            fastRefresh: false,
            // Use classic JSX runtime
            jsxRuntime: 'classic',
        }),
    ],
    // Prevent esbuild from also transforming JSX
    esbuild: {
        include: /\.(js|jsx)$/,
        exclude: /\.(ts|tsx)$/,
        jsx: 'transform',
    },
});