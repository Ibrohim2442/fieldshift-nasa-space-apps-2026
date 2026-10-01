import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { handleAdvisor } from './server/advisor.mjs'
import { handleHlsSample } from './server/hls.mjs'
import { handleHlsFieldSample } from './server/hls-field.mjs'
import { handleNexClimateHorizon } from './server/nex.mjs'
import { handleSoilGridsContext } from './server/soilgrids.mjs'
import { handlePowerHistory } from './server/power-history.mjs'
import { handlePowerClimate } from './server/power-climate.mjs'

declare const process: { env: Record<string, string | undefined>; cwd(): string }

export default defineConfig(({ mode }) => {
  const advisorEnv = { ...process.env, ...loadEnv(mode, process.cwd(), '') }
  return {
    plugins: [react(), { name: 'fieldshift-api', configureServer(server) {
      server.middlewares.use('/api/advisor', (req, res) => { void handleAdvisor(req, res, advisorEnv) })
      server.middlewares.use('/api/hls-sample', (req, res) => { void handleHlsSample(req, res) })
      server.middlewares.use('/api/hls-field-sample', (req, res) => { void handleHlsFieldSample(req, res) })
      server.middlewares.use('/api/nex-climate-horizon', (req, res) => { void handleNexClimateHorizon(req, res) })
      server.middlewares.use('/api/soilgrids-context', (req, res) => { void handleSoilGridsContext(req, res) })
      server.middlewares.use('/api/power-climate-history', (req, res) => { void handlePowerHistory(req, res) })
      server.middlewares.use('/api/power-climate', (req, res) => { void handlePowerClimate(req, res) })
    } }],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (/\/(leaflet|react-leaflet)\//.test(id)) return 'map-vendor'
            if (/\/(recharts|d3-[^/]+)\//.test(id)) return 'charts-vendor'
          },
        },
      },
    },
  }
})
