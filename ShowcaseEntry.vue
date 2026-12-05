<script setup>
defineProps({ entry: { type: Object, required: true } })
const asset = path => './' + path.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/')
</script>

<template>
  <article>
    <div class="left">
      <header>
        <p class="category">{{ entry.category }}</p>
        <h2><template v-if="entry.title === 'молодая Gillian Anderson'"><span class="muted">молодая</span> Gillian Anderson</template><template v-else>{{ entry.title }}</template></h2>
        <p v-if="entry.description" class="description">{{ entry.description }}</p>
      </header>
      <img v-if="entry.frames" class="frames" :src="asset(entry.frames)" :alt="'Кадры — ' + entry.title">
    </div>
    <img class="cover" :src="asset(entry.image)" :alt="entry.title">
  </article>
</template>
