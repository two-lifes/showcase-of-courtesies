import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

export function galleryImages() {
  let build
  return {
    name: 'gallery-images',
    configResolved(config) { build = config.command === 'build' },
    resolveId(id) { if (id === 'virtual:gallery-images') return '\0' + id },
    async load(id) {
      if (id !== '\0virtual:gallery-images') return
      const result = {}
      if (build) {
        const { entries } = JSON.parse(await readFile('entries.json', 'utf8'))
        const paths = new Set(entries.flatMap(e => [e.image, ...(e.frames || [])]))
        for (const path of paths) {
          const file = path.replace(/^\/+/, '')
          const data = await readFile(file)
          const meta = await sharp(data).metadata()
          const key = './' + file.split('/').map(encodeURIComponent).join('/')
          if (meta.format === 'svg' || (meta.pages || 1) > 1) {
            this.emitFile({ type:'asset', fileName:file, source:data })
            continue
          }
          const hash = createHash('sha256').update(data).digest('hex').slice(0,16)
          const w = meta.orientation >= 5 ? meta.height : meta.width
          const widths = [...new Set([96,192,384,640,1000,1600,2048].map(n => Math.min(n,w)))]
          result[key] = []
          for (const width of widths) {
            const source = await sharp(data).rotate().resize({width,withoutEnlargement:true}).webp({quality:width <= 384 ? 78 : 84}).toBuffer()
            const digest = createHash('sha256').update(source).digest('hex').slice(0,8)
            const fileName = 'photos/' + hash + '-' + width + '-' + digest + '.webp'
            this.emitFile({type:'asset',fileName,source})
            result[key].push({width,url:'./'+fileName})
          }
        }
      }
      return 'export default ' + JSON.stringify(result)
    }
  }
}
