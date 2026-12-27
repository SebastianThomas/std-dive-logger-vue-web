<template>
  <HomeSkeleton v-if="loading" />

  <div v-else-if="home" class="space-y-3 md:space-y-4">
    <!-- Greeting + CTA -->
    <div class="flex flex-wrap items-baseline justify-between gap-x-7 gap-y-1">
      <h1 class="text-xl md:text-2xl font-bold text-white">
        Welcome back, {{ home.userName }}<!-- Zero-width, so the brief refresh never moves the page.
     --><span
          v-if="cachedAt && updating && !isOffline"
          class="relative inline-block w-0 text-xs font-normal text-white/80"
          role="status"
          data-test="updating-indicator"
          ><i
            class="fa-solid fa-rotate-right fa-spin absolute bottom-0 left-2"
            title="Updating…"
            aria-hidden="true"
          ></i
          ><span class="sr-only">Updating…</span></span
        >
      </h1>
      <!-- Phones: its own row below the button, so it doesn't push the button down. -->
      <span
        v-if="cachedAt && (!updating || isOffline)"
        class="order-last basis-full text-xs text-white/80 sm:order-none sm:basis-auto"
        data-test="cached-chip"
      >
        <i class="fa-solid fa-plug-circle-xmark mr-1" aria-hidden="true"></i>Offline · as of
        {{ cachedAt }}
      </span>
      <RouterLink
        v-if="!readOnly"
        :to="{ name: 'DiveCreate' }"
        class="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        <i class="fa fa-plus mr-1" aria-hidden="true"></i>Log dive #{{ home.maxDiveNumber + 1 }}
      </RouterLink>
    </div>

    <!-- Anniversaries + the "time to go diving again" nudge -->
    <HomeReminders :reminders="home.reminders ?? []" />

    <!-- Headline tiles (straight on the dimmed background, like DiveView) -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3">
      <div
        v-for="tile in tiles"
        :key="tile.label"
        class="min-w-0 rounded-xl bg-white bg-opacity-90 shadow-md px-3 py-2 text-center"
        :style="{ color: 'var(--foreground)' }"
      >
        <p class="text-xs opacity-80 truncate">{{ tile.label }}</p>
        <p class="font-semibold text-sm">{{ tile.value }}</p>
      </div>
    </div>

    <!-- Activity (adaptive) -->
    <section
      v-if="home.diveCount > 0"
      class="rounded-xl bg-white bg-opacity-90 shadow-md p-3 md:p-5"
      :style="{ color: 'var(--foreground)' }"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 class="text-base md:text-lg font-semibold">{{ framing.headlineLabel }}</h2>
        <RouterLink :to="{ name: 'StatsTimeline' }" class="text-xs text-blue-600 hover:underline">
          Trends →
        </RouterLink>
      </div>
      <p class="mt-1">
        <span class="text-lg font-semibold">{{ framing.dives }}</span>
        {{ framing.dives === 1 ? 'dive' : 'dives' }}
        <span v-if="framing.hours != null" class="text-gray-500 dark:text-gray-400">
          · {{ framing.hours }} h
        </span>
      </p>
      <p
        v-if="framing.comparison"
        class="text-xs"
        :class="comparisonClass(framing.comparison.direction)"
      >
        <i :class="comparisonIcon(framing.comparison.direction)" aria-hidden="true"></i>
        {{ framing.comparison.text }}
      </p>
      <p v-if="activityFootnote" class="mt-1 text-xs text-gray-500 dark:text-gray-400">
        {{ activityFootnote }}
      </p>
      <!-- Suppressed while a "dive again" nudge banner is up - it already says this, louder. -->
      <p
        v-if="framing.staleNote != null && !hasDiveNudge"
        class="mt-1 text-xs text-amber-600 dark:text-amber-400"
      >
        It's been {{ framing.staleNote }} since your last logged dive.
      </p>
      <HomeActivityExtras :stats="home.activityStats" />
    </section>

    <!-- Highlighted dives -->
    <section
      v-if="home.highlightedDives.length"
      class="rounded-xl bg-white bg-opacity-90 shadow-md p-3 md:p-5"
      :style="{ color: 'var(--foreground)' }"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 class="text-base md:text-lg font-semibold">
          <i class="fa-solid fa-star mr-1 text-amber-500"></i>Highlighted
        </h2>
        <RouterLink
          :to="{ name: 'DiveList', query: { highlighted: '1' } }"
          class="text-xs text-blue-600 hover:underline"
        >
          See all →
        </RouterLink>
      </div>
      <ul class="mt-1 divide-y divide-gray-100 dark:divide-gray-700 text-sm">
        <HomeDiveRow
          v-for="d in home.highlightedDives"
          :key="d.id"
          :dive-id="d.id"
          :number="d.number"
          :identifier="d.identifier"
          :site-name="d.siteName"
          :start="d.start"
          :zone-id="d.zoneId"
          :max-depth="d.maxDepth"
          :bottom-time="d.bottomTime"
        />
      </ul>
    </section>

    <!-- Records -->
    <section v-if="hasRecords" class="rounded-xl bg-white bg-opacity-90 shadow-md p-3 md:p-5" :style="{ color: 'var(--foreground)' }">
      <h2 class="text-base md:text-lg font-semibold">Records</h2>
      <ul class="mt-1 divide-y divide-gray-100 dark:divide-gray-700 text-sm">
        <HomeDiveRow
          v-if="home.records.deepest"
          :dive-id="home.records.deepest.diveId"
          :number="home.records.deepest.diveNumber"
          :identifier="home.records.deepest.identifier"
          :site-name="home.records.deepest.siteName"
          :start="home.records.deepest.diveStart"
          :zone-id="home.records.deepest.zoneId"
          :max-depth="home.records.deepest.maxDepth"
          :bottom-time="home.records.deepest.bottomTime"
          badge="Deepest"
          emphasize="depth"
        />
        <HomeDiveRow
          v-if="home.records.longest"
          :dive-id="home.records.longest.diveId"
          :number="home.records.longest.diveNumber"
          :identifier="home.records.longest.identifier"
          :site-name="home.records.longest.siteName"
          :start="home.records.longest.diveStart"
          :zone-id="home.records.longest.zoneId"
          :max-depth="home.records.longest.maxDepth"
          :bottom-time="home.records.longest.bottomTime"
          badge="Longest"
          emphasize="time"
        />
      </ul>
      <p v-if="milestone" class="mt-1 text-xs text-blue-600 dark:text-blue-400">
        {{ milestone }}
      </p>
    </section>

    <!-- Recent dives -->
    <section v-if="home.recentDives.length" class="rounded-xl bg-white bg-opacity-90 shadow-md p-3 md:p-5" :style="{ color: 'var(--foreground)' }">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 class="text-base md:text-lg font-semibold">Recent dives</h2>
        <RouterLink :to="{ name: 'DiveList' }" class="text-xs text-blue-600 hover:underline">
          See all →
        </RouterLink>
      </div>
      <ul class="mt-1 divide-y divide-gray-100 dark:divide-gray-700 text-sm">
        <HomeDiveRow
          v-for="d in home.recentDives"
          :key="d.id"
          :dive-id="d.id"
          :number="d.number"
          :identifier="d.identifier"
          :site-name="d.siteName"
          :start="d.start"
          :zone-id="d.zoneId"
          :max-depth="d.maxDepth"
          :bottom-time="d.bottomTime"
        />
      </ul>
    </section>

    <!-- Buddies -->
    <section v-if="home.topBuddies.length" class="rounded-xl bg-white bg-opacity-90 shadow-md p-3 md:p-5" :style="{ color: 'var(--foreground)' }">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 class="text-base md:text-lg font-semibold">Regular buddies</h2>
        <RouterLink :to="{ name: 'ProfileBuddies' }" class="text-xs text-blue-600 hover:underline">
          All buddies →
        </RouterLink>
      </div>
      <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Weighted towards who you've dived with lately.</p>
      <div class="mt-1.5 flex flex-wrap gap-1.5">
        <span
          v-for="b in home.topBuddies"
          :key="b.name"
          class="text-xs px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200"
        >
          <i class="fas fa-user-group mr-1" aria-hidden="true"></i>{{ b.name }}
          <span class="opacity-60">· {{ b.diveCount }}{{ buddyRecency(b.lastDivedAt) }}</span>
        </span>
      </div>
    </section>

    <HomeQuickLinks />
  </div>

  <div v-else class="text-white/80 text-sm">
    Couldn't load your dashboard.
    <button class="underline" @click="load">Retry</button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { toast } from 'vue-sonner'
import { useApi } from '@/composables/useApi'
import { useReadOnlyMode } from '@/composables/useReadOnlyMode'
import { extractErrorDetail } from '@/lib/utils/apiErrors'
import { isOfflineError } from '@/lib/offline/offlineError'
import { formatSavedAt } from '@/lib/offline/formatSavedAt'
import { useAuthStore } from '@/stores/auth'
import { useOfflineStore } from '@/stores/offline'
import { formatDate, durationToMinutes } from '@/lib/utils/timeUtils'
import { pickActivityFraming } from '@/lib/home/activityFraming'
import type { HomeDashboard as HomeDashboardData } from '@/lib/types/home'
import HomeSkeleton from '@/components/home/HomeSkeleton.vue'
import HomeQuickLinks from '@/components/home/HomeQuickLinks.vue'
import HomeActivityExtras from '@/components/home/HomeActivityExtras.vue'
import HomeReminders from '@/components/home/HomeReminders.vue'
import HomeDiveRow from '@/components/home/HomeDiveRow.vue'

const { getWithToken } = useApi()
const { readOnly } = useReadOnlyMode()

const offline = useOfflineStore()
const { isOffline, isLoggedIn } = storeToRefs(useAuthStore())

// Stale-while-revalidate: this device's offline copy (plus any pushed snapshot) renders at once,
// the live dashboard replaces it when it arrives - or never, offline.
const home = ref<HomeDashboardData | null>(offline.mergedHome?.data ?? null)
const showingCached = ref(home.value != null)
const loading = ref(home.value == null)
const updating = ref(false)
const cachedAt = computed(() =>
  showingCached.value ? formatSavedAt(offline.mergedHome?.savedAt) : '',
)

let homeRequest: AbortController | null = null
onBeforeUnmount(() => homeRequest?.abort())
const load = async () => {
  homeRequest?.abort()
  const request = new AbortController()
  homeRequest = request
  if (home.value == null) loading.value = true
  updating.value = true
  try {
    const response = await getWithToken<HomeDashboardData>('/v1/home', { signal: request.signal })
    if (request.signal.aborted) return
    home.value = response.data
    showingCached.value = false
    void offline.saveHome(response.data)
  } catch (err) {
    if (request.signal.aborted) return
    // Offline: keep whatever is cached, the banner already says why.
    if (isOfflineError(err)) {
      if (home.value == null && offline.mergedHome) {
        home.value = offline.mergedHome.data
        showingCached.value = true
      }
      return
    }
    if (!showingCached.value) home.value = null
    toast.error(`Couldn't load your home dashboard: ${extractErrorDetail(err)}`)
  } finally {
    if (!request.signal.aborted) {
      loading.value = false
      updating.value = false
    }
  }
}
onMounted(load)

// A pushed snapshot landed (see stores/offline.ts): online, fetch the full dashboard; offline,
// the merged copy updates in place.
watch(
  () => offline.syncTick,
  () => {
    if (isLoggedIn.value && !isOffline.value) void load()
  },
)
watch(
  () => offline.mergedHome,
  (merged) => {
    if (showingCached.value && merged) home.value = merged.data
  },
)

const framing = computed(() => pickActivityFraming(home.value!))
const thisYear = new Date().getFullYear()

// The "dive again" nudge is now a server-side reminder (HomeReminders); use its presence to
// suppress the quieter in-section staleNote so we don't say the same thing twice.
const hasDiveNudge = computed(() =>
  (home.value?.reminders ?? []).some((r) => r.kind === 'DIVE_AGAIN_NUDGE'),
)

// framing.footnote carries "diving since … · ~N/yr"; append the year-to-date count (also not in
// the tiles). Both halves are optional, so join defensively.
const activityFootnote = computed(() => {
  const parts = [framing.value.footnote]
  if ((home.value?.divesThisYear ?? 0) > 0) {
    parts.push(`${home.value!.divesThisYear} so far in ${thisYear}`)
  }
  return parts.filter(Boolean).join(' · ')
})

// Small "· 3 mo ago" suffix on a regular-buddy chip, reinforcing the recency-weighted ranking.
const buddyRecency = (ms: number | null | undefined): string => {
  if (ms == null) return ''
  const days = Math.floor((Date.now() - ms) / 86_400_000)
  if (days <= 31) return ' · this month'
  const months = Math.round(days / 30.44)
  if (months < 12) return ` · ${months} mo ago`
  return ` · ${Math.round(months / 12)} y ago`
}

const totalHours = computed(() =>
  home.value?.totalBottomTime == null
    ? null
    : Math.round((durationToMinutes(home.value.totalBottomTime) / 60) * 10) / 10,
)

const lastDiveLabel = computed(() => {
  const ms = home.value?.lastDiveStart
  if (ms == null) return '—'
  const days = Math.floor((Date.now() - ms) / 86_400_000)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  return formatDate(ms).split(',')[0] ?? formatDate(ms)
})

const tiles = computed(() => {
  const h = home.value
  if (!h) return []
  const out: { label: string; value: string | number }[] = [{ label: 'Dives', value: h.diveCount }]
  if (totalHours.value != null) out.push({ label: 'Bottom time', value: `${totalHours.value} h` })
  if (h.maxDepth != null) out.push({ label: 'Deepest', value: `${h.maxDepth.toFixed(1)} m` })
  if (h.lastDiveStart != null) out.push({ label: 'Last dive', value: lastDiveLabel.value })
  return out
})

const hasRecords = computed(
  () => !!(home.value?.records.deepest || home.value?.records.longest),
)

const milestone = computed(() => {
  const n = home.value?.diveCount ?? 0
  const nextCentury = Math.ceil((n + 1) / 100) * 100
  const away = nextCentury - n
  return away > 0 && away <= 5 ? `${away} ${away === 1 ? 'dive' : 'dives'} to your ${nextCentury}th 🎉` : ''
})

const comparisonClass = (dir: 'up' | 'down' | 'flat') =>
  dir === 'up'
    ? 'text-green-600 dark:text-green-400'
    : dir === 'down'
      ? 'text-red-600 dark:text-red-400'
      : 'text-gray-500 dark:text-gray-400'

const comparisonIcon = (dir: 'up' | 'down' | 'flat') =>
  dir === 'up'
    ? 'fa fa-arrow-trend-up mr-1'
    : dir === 'down'
      ? 'fa fa-arrow-trend-down mr-1'
      : 'fa fa-minus mr-1'
</script>
