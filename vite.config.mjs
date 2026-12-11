import {defineConfig} from 'vite'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

const require = createRequire(import.meta.url)
function installed(name) {
  try { return !!require.resolve(name) }
  catch { return false }
}
const hasSass = installed('sass')
const nativeMotion = fileURLToPath(new URL('./src/lib/native-motion.ts', import.meta.url))
const styles = ['hud', 'hero', 'sections', 'responsive']
const aliases = Object.fromEntries(styles.map(name => [
  './styles/' + name + '.scss',
  fileURLToPath(new URL('./src/styles/' + name + '.scss.css', import.meta.url))
]))

// GitHub Pages serves project sites from /<repo>/. The workflow sets BASE_PATH
// from the repository name; local builds and dev use the server root.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  resolve: {alias: {
    ...(!installed('gsap') ? {gsap: nativeMotion} : {}),
    ...(!hasSass ? aliases : {})
  }},
  // These style modules use the CSS-compatible subset of SCSS.
  plugins: hasSass ? [] : [{
    name: 'offline-styles',
    load(id) {
      if (id.endsWith('.scss.css')) return readFile(id.slice(0, -4), 'utf8')
    },
    handleHotUpdate({file, server}) {
      if (file.endsWith('.scss')) server.ws.send({type:'full-reload'})
    }
  }],
  build: {chunkSizeWarningLimit: 700}
})
