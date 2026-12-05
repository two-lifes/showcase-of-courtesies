<script setup>
import { ref } from 'vue'
const props = defineProps({ src: String, alt: String, eager: Boolean, priority: Boolean })
const state = ref('pending')
const ratio = ref(1)
async function loaded(event) {
  const img = event.currentTarget
  const url = img.currentSrc
  try { await img.decode() } catch { /* Some formats can render without decode(). */ }
  if (img.currentSrc !== url || !img.naturalWidth) return
  ratio.value = img.naturalWidth / img.naturalHeight
  state.value = 'ready'
}
</script>

<template>
  <span class="photo-surface" :class="'photo-' + state" :style="{ '--photo-ratio': ratio }">
    <img :src="props.src" :alt="alt" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : 'auto'" decoding="async" draggable="false" @load="loaded" @error="state = 'failed'">
  </span>
</template>
