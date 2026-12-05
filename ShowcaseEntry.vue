<script setup>
import { computed, ref } from 'vue'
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
let opener, start
function openPhoto(index, event) {
  active.value = index
  opener = event.currentTarget
  dialog.value.showModal()
}
function step(n) { active.value = (active.value + n + photos.value.length) % photos.value.length }
function touchStart(e) {
  start = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null
}
function touchEnd(e) {
  if (start && !e.touches.length) {
    const dx = e.changedTouches[0].clientX - start[0], dy = e.changedTouches[0].clientY - start[1]
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1)
  }
  start = null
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
            <img :src="asset(path)" :alt="entry.title + ' — кадр ' + (1 + i + (r ? rows[0].length : 0))">
          </button>
        </div>
      </div>
    </div>
    <button class="cover photo-trigger" type="button" aria-haspopup="dialog" @click="openPhoto(photos.length - 1, $event)">
      <img :src="asset(entry.image)" :alt="entry.title">
    </button>
    <dialog ref="dialog" class="viewer" :aria-label="'Фотографии — ' + entry.title"
      @close="opener?.focus({ preventScroll: true })"
      @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
      <div class="viewer-stage" @click.self="dialog.close()" @touchstart.passive="touchStart" @touchend.passive="touchEnd" @touchcancel="start = null">
        <img :src="asset(photos[active])" :alt="entry.title + ' — фото ' + (active + 1)" draggable="false">
      </div>
      <button autofocus class="viewer-close" aria-label="Закрыть" @click="dialog.close()">×</button>
      <nav class="viewer-nav" aria-label="Листание фотографий">
        <button v-if="photos.length > 1" aria-label="Предыдущая фотография" @click="step(-1)">←</button>
        <span aria-live="polite" aria-atomic="true">{{ active + 1 }} / {{ photos.length }}</span>
        <button v-if="photos.length > 1" aria-label="Следующая фотография" @click="step(1)">→</button>
      </nav>
    </dialog>
  </article>
</template>


