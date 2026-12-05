<script setup>
import { computed, nextTick, ref } from 'vue'
import PhotoSurface from './PhotoSurface.vue'
const props = defineProps({ number: { type: Number, required: true }, entry: { type: Object, required: true } })
const asset = path => './' + path.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/')
const rows = computed(() => {
  const images = props.entry.frames || []
  if (images.length < 4) return images.length ? [images] : []
  const split = Math.ceil(images.length / 2)
  return [images.slice(0, split), images.slice(split)]
})
const dialog = ref(null)
const active = ref(0)
const photos = computed(() => [...(props.entry.frames || []), props.entry.image].filter(Boolean))
const showing = ref(false)
const drag = ref(0)
let opener, start
function selectPhoto(n) {
  active.value = (n + photos.value.length) % photos.value.length
  nextTick(() => {
    const strip = dialog.value?.querySelector('.filmstrip')
    const thumb = strip?.children[active.value]
    if (thumb) strip.scrollLeft = thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2
  })
}
function openPhoto(index, event) {
  opener = event.currentTarget
  showing.value = true
  selectPhoto(index)
  dialog.value.showModal()
}
function closed() {
  showing.value = false
  start = null
  drag.value = 0
  opener?.focus({ preventScroll: true })
}
function step(n) { selectPhoto(active.value + n) }
function touchStart(e) {
  drag.value = 0
  start = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null
}
function touchMove(e) {
  if (!start || e.touches.length !== 1) { start = null; drag.value = 0; return }
  const dx = e.touches[0].clientX - start[0], dy = e.touches[0].clientY - start[1]
  drag.value = Math.abs(dx) > Math.abs(dy) * 1.4 ? Math.max(-100, Math.min(100, dx * .5)) : 0
}
function touchEnd(e) {
  if (start && !e.touches.length) {
    const dx = e.changedTouches[0].clientX - start[0], dy = e.changedTouches[0].clientY - start[1]
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1)
  }
  start = null
  drag.value = 0
}
</script>

<template>
  <article>
    <div class="left">
      <header>
        <div class="entry-line">
          <p class="toc-category">{{ entry.category }}</p>
          <span class="toc-leader" aria-hidden="true"></span>
          <span class="toc-number">{{ String(number).padStart(2, '0') }}</span>
        </div>
        <h2 class="toc-name"><template v-if="entry.title === 'молодая Gillian Anderson'"><span class="muted">молодая</span> Gillian Anderson</template><template v-else>{{ entry.title }}</template></h2>
        <p v-if="entry.description" class="description">{{ entry.description }}</p>
      </header>
      <div v-if="rows.length" class="frames" :aria-label="'Коллаж — ' + entry.title" role="group">
        <div v-for="(row, r) in rows" :key="r" class="frame-row">
          <button v-for="(path, i) in row" :key="i" class="photo-trigger" type="button" aria-haspopup="dialog" @click="openPhoto(i + (r ? rows[0].length : 0), $event)">
            <PhotoSurface :key="path" :src="asset(path)" :sizes="`(max-width: 1132px) calc((100vw - 32px) * ${0.4582 / row.length}), ${Math.ceil(504 / row.length)}px`" :alt="entry.title + ' — кадр ' + (1 + i + (r ? rows[0].length : 0))" />
          </button>
        </div>
      </div>
    </div>
    <button class="cover photo-trigger" type="button" aria-haspopup="dialog" @click="openPhoto(photos.length - 1, $event)">
      <PhotoSurface :key="entry.image" :src="asset(entry.image)" sizes="(max-width: 1132px) 46vw, 500px" :alt="entry.title" :eager="number === 1" :priority="number === 1" />
    </button>
    <dialog ref="dialog" class="viewer" :aria-label="'Фотографии — ' + entry.title"
      @close="closed" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
      <div class="viewer-bar">
        <div><small>{{ entry.category }}</small><p>{{ entry.title }}</p></div>
        <button class="viewer-close" autofocus aria-label="Закрыть" @click="dialog.close()"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </div>
      <div class="viewer-stage" @click.self="dialog.close()" @touchstart.passive="touchStart" @touchmove.passive="touchMove" @touchend.passive="touchEnd" @touchcancel="start=null; drag=0">
        <Transition name="photo-change">
          <PhotoSurface v-if="showing" :key="active" :src="asset(photos[active])" sizes="100vw" eager priority :alt="entry.title + ' — фото ' + (active + 1)" :style="{translate: drag + 'px 0'}" />
        </Transition>
      </div>
      <div class="viewer-bottom">
        <nav v-if="showing && photos.length > 1" class="filmstrip" aria-label="Выбрать фотографию">
          <button v-for="(photo, i) in photos" :key="i" :aria-label="'Выбрать фото ' + (i+1)" :aria-current="i === active ? 'true' : undefined" @click="selectPhoto(i)"><PhotoSurface :key="photo" :src="asset(photo)" sizes="48px" alt="" /></button>
        </nav>
        <nav class="viewer-nav" aria-label="Листание фотографий">
          <button v-if="photos.length > 1" aria-label="Предыдущая фотография" @click="step(-1)"><svg viewBox="0 0 24 24"><path d="m14 5-7 7 7 7"/></svg></button>
          <span aria-live="polite" aria-atomic="true">{{ String(active + 1).padStart(2,'0') }} / {{ String(photos.length).padStart(2,'0') }}</span>
          <button v-if="photos.length > 1" aria-label="Следующая фотография" @click="step(1)"><svg viewBox="0 0 24 24"><path d="m10 5 7 7-7 7"/></svg></button>
        </nav>
      </div>
    </dialog>
  </article>
</template>



