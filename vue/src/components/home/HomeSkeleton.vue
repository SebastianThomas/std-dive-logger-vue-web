<template>
  <div class="space-y-3 md:space-y-4 animate-pulse">
    <div class="flex flex-wrap items-center justify-between gap-x-7 gap-y-1">
      <div class="h-7 w-56 rounded bg-white/20"></div>
      <div class="h-8 w-28 rounded-lg bg-white/20"></div>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3">
      <div v-for="i in 4" :key="i" class="h-13 rounded-xl bg-white/15"></div>
    </div>
    <div class="h-24 rounded-xl bg-white/10"></div>
    <div class="h-40 rounded-xl bg-white/10"></div>
  </div>
</template>

<script setup lang="ts">
// Neutral placeholder shown (a) before the initial auth check resolves - so a returning user
// never flashes the marketing page - and (b) while HomeDashboard's own /v1/home fetch is pending.
</script>
