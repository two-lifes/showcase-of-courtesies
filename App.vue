<script setup>
import { entries } from './entries.json'
import ShowcaseEntry from './ShowcaseEntry.vue'
</script>

<template>
  <main aria-label="Избранное">
    <ShowcaseEntry v-for="(entry, index) in entries" :key="index" :entry="entry" />
  </main>
</template>
