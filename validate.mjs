import { readFileSync, statSync } from 'node:fs'
import { resolve, relative, sep, isAbsolute } from 'node:path'

const { entries } = JSON.parse(readFileSync('entries.json', 'utf8'))
for (const [i, entry] of entries.entries()) {
  if (!entry.category || !entry.title || !entry.image) throw Error('Заполните запись ' + (i + 1))
  for (const src of [entry.image, entry.frames].filter(Boolean)) {
    const file = resolve(src.replace(/^\/+/, ''))
    const rel = relative(resolve('assets'), file)
    if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel) || !statSync(file).isFile()) {
      throw Error('Проверьте изображение ' + src)
    }
  }
}
