<script setup>
import { nextTick, onMounted, onUnmounted } from 'vue'
import { entries } from './entries.json'
import ShowcaseEntry from './ShowcaseEntry.vue'

const contents = location.pathname.replace(/\/$/, '') === '/contents' || location.search === '?contents'
const local = location.protocol === 'file:'
const home = local ? location.pathname : '/'
const indexUrl = local ? '?contents' : '/contents'
const id = i => 'entry-' + (i + 1)
let observer
onMounted(async () => {
  document.title = contents ? 'Содержание — Избранное' : 'Избранное'
  if (contents) return
  await nextTick()
  const anchor = document.getElementById(location.hash.slice(1))
  if (anchor?.matches('article')) {
    anchor.focus({ preventScroll: true })
    anchor.scrollIntoView({ block: 'start' })
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(items => {
      for (const { target, isIntersecting } of items) {
        if (!isIntersecting) continue
        target.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 380, easing: 'ease-out'})
        observer.unobserve(target)
      }
    })
    document.querySelectorAll('article').forEach(el => observer.observe(el))
  }
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div class="corner"><a :class="{ 'contents-glass': !contents }" :href="contents ? home : indexUrl">{{ contents ? 'К карточкам' : 'Содержание' }}</a></div>
  <main v-if="contents" class="contents" aria-labelledby="contents-heading">
    <h1 id="contents-heading">Содержание</h1>
    <nav aria-label="Содержание"><ol>
      <li v-for="(entry, i) in entries" :key="i">
        <a :href="home + '#' + id(i)">
          <span class="toc-name">{{ entry.title }}</span>
          <span class="toc-leader" aria-hidden="true"></span>
          <span class="toc-category">{{ entry.category }}</span>
          <span class="toc-number">{{ String(i + 1).padStart(2, '0') }}</span>
        </a>
      </li>
    </ol></nav>
  </main>
  <main v-else aria-label="Избранное">
    <ShowcaseEntry v-for="(entry, index) in entries" :id="id(index)" :key="index" :entry="entry" :number="index + 1" tabindex="-1" />
  </main>
</template>
