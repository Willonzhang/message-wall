import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import path from 'node:path'
export default defineConfig({
    base: '/admin/',
    plugins: [
        vue(),
        createSvgIconsPlugin({
            iconDirs: [path.resolve(__dirname,'src/assets/fonts/icon')],
            symbolId: 'icon-[name]',
        }),
    ],
    resolve: {
        alias: { '@': path.resolve(__dirname, 'src') },
    },
    server: {
        port: 8081,
    },
    css: {
        preprocessorOptions: {
            less: {
                additionalData: `@import "${path.resolve(__dirname,'src/styles/commons.less').replace(/\\/g, '/')}";`,
            },
        },
    },
})