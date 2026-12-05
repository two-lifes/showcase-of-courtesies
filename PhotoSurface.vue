<script setup>
import { ref, computed } from 'vue'
import images from 'virtual:gallery-images'
const props = defineProps({ src: String, sizes: String, alt: String, eager: Boolean, priority: Boolean })
const variants = computed(() => images[props.src] || [])
const srcset = computed(() => variants.value.map(v => v.url + ' ' + v.width + 'w').join(', ') || undefined)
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
    <img :srcset="srcset" :sizes="sizes" :src="variants[0]?.url || props.src" :alt="alt" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : 'auto'" decoding="async" draggable="false" @load="loaded" @error="state = 'failed'">
  </span>
</template>
