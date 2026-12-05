<script setup>
import { computed } from 'vue'
const props = defineProps({ entry: { type: Object, required: true } })
const asset = path => './' + path.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/')
const rows = computed(() => {
  const images = props.entry.frames || []
  if (images.length < 4) return images.length ? [images] : []
  const split = Math.ceil(images.length / 2)
  return [images.slice(0, split), images.slice(split)]
})
</script>

<template>
  <article>
    <div class="left">
      <header>
        <p class="category">{{ entry.category }}</p>
        <h2><template v-if="entry.title === 'молодая Gillian Anderson'"><span class="muted">молодая</span> Gillian Anderson</template><template v-else>{{ entry.title }}</template></h2>
        <p v-if="entry.description" class="description">{{ entry.description }}</p>
      </header>
      <div v-if="rows.length" class="frames" :aria-label="'Коллаж — ' + entry.title" role="group">
        <div v-for="(row, r) in rows" :key="r" class="frame-row">
          <img v-for="(path, i) in row" :key="i" :src="asset(path)" :alt="entry.title + ' — кадр ' + (1 + i + (r ? rows[0].length : 0))">
        </div>
      </div>
    </div>
    <img class="cover" :src="asset(entry.image)" :alt="entry.title">
  </article>
</template>

