import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [{
    name: 'preload-project-showcase',
    transformIndexHtml(_html, { path, bundle }) {
      if (path !== '/projects.html' || !bundle) return
      return Object.values(bundle)
        .filter(chunk => chunk.type === 'chunk' && ['showcase', 'project-docs'].includes(chunk.name))
        .map(chunk => ({
          tag: 'link',
          attrs: { rel: 'modulepreload', crossorigin: '', href: '/' + chunk.fileName },
          injectTo: 'head'
        }))
    },
  }],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        projects: resolve(__dirname, 'projects.html'),
        '3d-demo': resolve(__dirname, '3d-demo.html'),
      },
      output: {
        manualChunks(id) {
          if (/\/src\/data\/projects(\.zh)?\.json$/.test(id.replaceAll('\\', '/'))) {
            return 'project-docs'
          }
          if (id.includes('node_modules/three') || id.includes('node_modules\\three')) {
            return 'vendor-three'
          }
          if (id.includes('node_modules/gsap') || id.includes('node_modules\\gsap')) {
            return 'vendor-gsap'
          }
        },
      },
    },
  },
})
