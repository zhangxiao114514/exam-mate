import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 构建优化
  build: {
    // 启用代码压缩
    minify: 'terser',
    // 代码分割
    rollupOptions: {
      output: {
        manualChunks: {
          // 将第三方库拆分为独立chunk
          vendor: ['react', 'react-dom', 'react-router-dom'],
          antd: ['antd'],
          zustand: ['zustand'],
        },
        // 优化chunk命名
        chunkFileNames: 'assets/[name].[hash].js',
        entryFileNames: 'assets/[name].[hash].js',
        assetFileNames: 'assets/[name].[hash].[ext]',
      },
    },
    // 启用sourcemap以方便调试
    sourcemap: false,
  },
  // 开发服务器优化
  server: {
    // 启用HMR
    hmr: {
      overlay: true,
    },
    // 增加文件监听上限
    watch: {
      ignored: ['**/node_modules/**', '**/.git/**'],
      usePolling: false,
    },
  },
  // 解析优化
  resolve: {
    // 别名配置
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  // CSS优化
  css: {
    // 启用CSS模块化
    modules: {
      localsConvention: 'camelCase',
    },
    // 启用CSS压缩
    devSourcemap: false,
  },
  // 优化依赖预构建
  optimizeDeps: {
    // 预构建依赖
    include: ['react', 'react-dom', 'react-router-dom', 'antd', 'zustand'],
    // 强制预构建
    force: true,
  },
})
