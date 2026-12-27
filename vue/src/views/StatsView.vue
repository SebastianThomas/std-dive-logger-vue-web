<template>
  <div class="min-h-full flex justify-center items-start pt-4 px-2 sm:px-4 md:pt-10 md:px-8">
    <div class="w-full max-w-4xl">
      <!-- Stat Type Selector -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6 mb-4 md:mb-6">
        <div class="flex items-center justify-between flex-wrap gap-2 mb-4 md:mb-6">
          <h1 class="text-xl md:text-2xl font-bold">Dive Statistics</h1>
          <RouterLink
            :to="{ name: 'StatsTimeline' }"
            class="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            <i class="fa fa-chart-area"></i> View trends over time →
          </RouterLink>
        </div>
        <!-- Phones: two compact columns, titles only, so the chosen stats start on the first screen. -->
        <div class="grid grid-cols-2 gap-2 md:gap-4">
          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'overall'
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-blue-400',
            ]"
            @click="selectStat('overall')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-chart-line text-lg md:text-2xl text-blue-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">Overall Stats</h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">Total dives and achievements</p>
              </div>
            </div>
          </button>

          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'year'
                ? 'border-green-600 bg-green-50 dark:bg-green-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-green-400',
            ]"
            @click="selectStat('year')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-calendar text-lg md:text-2xl text-green-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">By Year</h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">Stats broken down by year</p>
              </div>
            </div>
          </button>

          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'site'
                ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-purple-400',
            ]"
            @click="selectStat('site')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-map-pin text-lg md:text-2xl text-purple-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">By Dive Site</h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">Stats per location</p>
              </div>
            </div>
          </button>

          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'site-type'
                ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-teal-400',
            ]"
            @click="selectStat('site-type')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-water text-lg md:text-2xl text-teal-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">By Site Type</h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">Wreck, reef, wall, ...</p>
              </div>
            </div>
          </button>

          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'water-type'
                ? 'border-cyan-600 bg-cyan-50 dark:bg-cyan-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-cyan-400',
            ]"
            @click="selectStat('water-type')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-droplet text-lg md:text-2xl text-cyan-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">By Water Type</h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">Salt, fresh, brackish</p>
              </div>
            </div>
          </button>

          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'buddy'
                ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-orange-400',
            ]"
            @click="selectStat('buddy')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-people-group text-lg md:text-2xl text-orange-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">By Buddy</h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">Stats per dive buddy</p>
              </div>
            </div>
          </button>

          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'buddy-roles'
                ? 'border-rose-600 bg-rose-50 dark:bg-rose-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-rose-400',
            ]"
            @click="selectStat('buddy-roles')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-user-shield text-lg md:text-2xl text-rose-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">By Buddy Role</h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">How often each role was set</p>
              </div>
            </div>
          </button>

          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'base'
                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400',
            ]"
            @click="selectStat('base')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-gears text-lg md:text-2xl text-indigo-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">
                  By Base <span class="sm:hidden">Config</span
                  ><span class="hidden sm:inline">Configuration</span>
                </h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">Stats per Configuration</p>
              </div>
            </div>
          </button>

          <button
            :class="[
              'p-2.5 md:p-4 rounded-lg border-2 transition-all',
              selectedStat === 'tag'
                ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-purple-400',
            ]"
            @click="selectStat('tag')"
          >
            <div class="flex items-center gap-2 md:gap-3">
              <i class="fas fa-tags text-lg md:text-2xl text-purple-600"></i>
              <div class="text-left">
                <h3 class="font-semibold text-sm md:text-base">By Tag</h3>
                <p class="hidden sm:block text-sm text-gray-600 dark:text-gray-400">Stats per tag or combination</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- Stats Display -->
      <div v-if="loading" class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-8 text-center">
        <div class="flex justify-center mb-4">
          <i class="fas fa-spinner fa-spin text-3xl text-blue-600"></i>
        </div>
        <p class="text-gray-600 dark:text-gray-400">Loading statistics...</p>
      </div>

      <OfflinePlaceholder
        v-else-if="offlineUnavailable"
        title="Statistics aren't available offline"
      />
      <div
        v-else-if="error"
        class="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-xl p-4 md:p-6"
      >
        <h3 class="font-semibold text-red-800 dark:text-red-200 mb-2">Error Loading Stats</h3>
        <p class="text-red-700 dark:text-red-300">{{ error }}</p>
      </div>

      <!-- Overall Stats -->
      <div v-else-if="selectedStat === 'overall' && overallStats" class="space-y-4 md:space-y-6">
        <StatCard :stats="overallStats" />
      </div>

      <!-- Year Stats -->
      <div v-else-if="selectedStat === 'year'" class="space-y-4 md:space-y-6">
        <div
          v-for="[year, item] of Object.entries(yearStats)"
          :key="year"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6"
        >
          <h2 class="text-xl font-bold mb-4">{{ year }}</h2>
          <StatCard :stats="item" />
        </div>
      </div>

      <!-- Site Stats -->
      <div v-else-if="selectedStat === 'site'" class="space-y-4 md:space-y-6">
        <div
          v-for="item in siteStats"
          :key="item.key.id"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6"
        >
          <h2 class="text-xl font-bold mb-2">
            <i class="fas fa-map-pin mr-2 text-purple-600"></i>{{ item.key.name }}
          </h2>
          <StatCard :stats="item.stats" />
        </div>
      </div>

      <!-- Site Type Stats -->
      <div v-else-if="selectedStat === 'site-type'" class="space-y-4 md:space-y-6">
        <div
          v-for="item in siteTypeStats"
          :key="item.key"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6"
        >
          <h2 class="text-xl font-bold mb-4">
            <i class="fas fa-water mr-2 text-teal-600"></i
            >{{ item.key === 'UNSPECIFIED' ? 'Unspecified' : siteTypeLabel(item.key) }}
          </h2>
          <StatCard :stats="item.stats" />
        </div>
      </div>

      <!-- Water Type Stats -->
      <div v-else-if="selectedStat === 'water-type'" class="space-y-4 md:space-y-6">
        <div
          v-for="item in waterTypeStats"
          :key="item.key"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6"
        >
          <h2 class="text-xl font-bold mb-4">
            <i class="fas fa-droplet mr-2 text-cyan-600"></i>{{ waterTypeLabel(item.key) }}
          </h2>
          <StatCard :stats="item.stats" />
        </div>
        <p
          v-if="waterTypeStats.some((i) => i.key === 'UNSPECIFIED')"
          class="text-sm text-gray-600 dark:text-gray-400"
        >
          "Not specified" dives are at sites without a water type - set it on the dive site's page.
        </p>
      </div>

      <!-- Buddy Stats -->
      <div v-else-if="selectedStat === 'buddy'" class="space-y-4 md:space-y-6">
        <div
          v-for="item in buddyStats"
          :key="item.key"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6"
        >
          <h2 class="text-xl font-bold mb-4">
            <i class="fas fa-user mr-2 text-orange-600"></i>{{ item.key || 'Unknown' }}
          </h2>
          <StatCard :stats="item.stats" />
        </div>
      </div>

      <!-- Buddy Role Stats -->
      <div v-else-if="selectedStat === 'buddy-roles' && buddyRoleStats" class="space-y-4 md:space-y-6">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6">
          <h2 class="text-xl font-bold mb-4">
            <i class="fas fa-user-shield mr-2 text-rose-600"></i>Overall
          </h2>
          <BuddyRoleCountList :counts="buddyRoleStats.overall" />
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6">
          <h2 class="text-lg font-semibold mb-3">By Buddy</h2>
          <div class="space-y-3">
            <div v-for="b in buddyRoleStats.byBuddy" :key="b.group">
              <h3 class="font-medium mb-1">{{ b.group }} <span class="text-sm text-gray-400">({{ b.total }})</span></h3>
              <BuddyRoleCountList :counts="b.counts" />
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6">
          <h2 class="text-lg font-semibold mb-3">By Site</h2>
          <div class="space-y-3">
            <div v-for="b in buddyRoleStats.bySite" :key="b.group">
              <h3 class="font-medium mb-1">{{ b.group }} <span class="text-sm text-gray-400">({{ b.total }})</span></h3>
              <BuddyRoleCountList :counts="b.counts" />
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6">
          <h2 class="text-lg font-semibold mb-3">By Year</h2>
          <div class="space-y-3">
            <div v-for="b in buddyRoleStats.byYear" :key="b.group">
              <h3 class="font-medium mb-1">{{ b.group }} <span class="text-sm text-gray-400">({{ b.total }})</span></h3>
              <BuddyRoleCountList :counts="b.counts" />
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6">
          <h2 class="text-lg font-semibold mb-3">By Month</h2>
          <div class="space-y-3">
            <div v-for="b in buddyRoleStats.byMonth" :key="b.group">
              <h3 class="font-medium mb-1">{{ b.group }} <span class="text-sm text-gray-400">({{ b.total }})</span></h3>
              <BuddyRoleCountList :counts="b.counts" />
            </div>
          </div>
        </div>
      </div>

      <!-- Base Configuration Stats -->
      <div v-else-if="selectedStat === 'base'" class="space-y-4 md:space-y-6">
        <div
          v-for="item in baseStats"
          :key="item.key ?? 'unspecified'"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6"
        >
          <h2 class="text-xl font-bold mb-4">
            <i class="fas fa-gear mr-2 text-indigo-600"></i>{{ baseConfigLabel(item.key) }}
          </h2>
          <StatCard :stats="item.stats" />
        </div>
      </div>

      <!-- Tag Stats -->
      <div v-else-if="selectedStat === 'tag'" class="space-y-4 md:space-y-6">
        <!-- Tag combination picker -->
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6">
          <h2 class="text-lg font-semibold mb-3">Filter by tag combination</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-3">
            Select multiple tags to see stats for dives that have <strong>all</strong> of them.
          </p>
          <div v-if="tagStats.length" class="flex flex-wrap gap-2">
            <button
              v-for="item in tagStats"
              :key="item.key.id"
              type="button"
              :class="[
                'px-3 py-1 rounded-full text-sm font-medium border transition-colors',
                selectedTagFilter.has(item.key.id)
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-500 hover:border-purple-400 hover:text-purple-700 dark:hover:text-purple-300',
              ]"
              @click="toggleTagFilter(item.key.id)"
            >
              {{ item.key.name }}
              <span class="ml-1 opacity-60 text-xs">{{ item.key.diveCount }}</span>
            </button>
          </div>
          <p v-else class="text-sm text-gray-400 italic">No tagged dives yet.</p>

          <button
            v-if="selectedTagFilter.size"
            @click="selectedTagFilter = new Set()"
            class="mt-3 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 underline"
          >
            Clear filter
          </button>
        </div>

        <!-- Combination stats -->
        <div
          v-if="selectedTagFilter.size > 0"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6"
        >
          <h2 class="text-xl font-bold mb-1">
            <i class="fas fa-layer-group mr-2 text-purple-600"></i>
            Combination: {{ selectedTagNames }}
          </h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Dives carrying <strong>all</strong> selected tags
          </p>
          <div v-if="tagFilterLoading && !tagFilterStats" class="text-gray-400 text-sm">Loading…</div>
          <div
            v-else-if="tagFilterStats"
            class="transition-opacity"
            :class="{ 'opacity-60': tagFilterLoading }"
            :aria-busy="tagFilterLoading"
          >
            <p
              v-if="tagFilterStats.diveCount === 0"
              class="text-gray-400 italic text-sm"
            >
              No dives match this combination.
            </p>
            <StatCard v-else :stats="tagFilterStats" />
          </div>
        </div>

        <!-- Per-tag breakdown -->
        <div v-if="tagStats.length" class="space-y-4">
          <h2 class="text-lg font-semibold text-gray-600 dark:text-gray-300 px-1">
            Individual tag breakdown
          </h2>
          <div
            v-for="item in tagStats"
            :key="item.key.id"
            class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 md:p-6"
          >
            <h2 class="text-xl font-bold mb-1">
              <span
                class="inline-block px-2.5 py-0.5 rounded-full text-sm font-medium mr-2"
                :class="
                  item.key.autoDetectRule
                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200'
                    : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                "
              >
                {{ item.key.name }}
              </span>
              <span class="text-sm font-normal text-gray-400">
                {{ item.key.diveCount }} {{ item.key.diveCount === 1 ? 'dive' : 'dives' }}
              </span>
            </h2>
            <StatCard :stats="item.stats" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { clampedCycleIndex } from '@/lib/utils/cycle'
import { isTypingTarget } from '@/lib/shortcuts/typingTarget'
import { useRouter, useRoute } from 'vue-router'
import { useApi } from '@/composables/useApi'
import StatCard from '@/components/StatCard.vue'
import BuddyRoleCountList from '@/components/stats/BuddyRoleCountList.vue'
import OfflinePlaceholder from '@/components/ui/OfflinePlaceholder.vue'
import { isOfflineError } from '@/lib/offline/offlineError'
import type {
  UserDiveStats,
  UserDiveStatsByYear,
  UserDiveStatsBySite,
  UserDiveStatsBySiteType,
  UserDiveStatsByWaterType,
  UserDiveStatsByBuddy,
  UserDiveStatsByBaseConfiguration,
  UserDiveStatsByTag,
  BuddyRoleStats,
} from '@/lib/types/stats'
import {
  BASE_CONFIGURATION_LABELS,
  type BaseConfiguration,
  DIVE_SITE_TYPE_LABELS,
  type DiveSiteType,
  WATER_TYPE_LABELS,
  type WaterType,
} from '@/lib/types/dive'

const router = useRouter()
const route = useRoute()
const { getWithToken } = useApi()

type StatType =
  | 'overall'
  | 'year'
  | 'site'
  | 'site-type'
  | 'water-type'
  | 'buddy'
  | 'buddy-roles'
  | 'base'
  | 'tag'

// Fixed order, matching the tab row in the template - also what 'n'/'p' step through below.
const STAT_TYPES: StatType[] = [
  'overall',
  'year',
  'site',
  'site-type',
  'water-type',
  'buddy',
  'buddy-roles',
  'base',
  'tag',
]

const selectedStat = ref<StatType>('overall')
const loading = ref(false)
const error = ref<string | null>(null)
const offlineUnavailable = ref(false)

// Cache for each stat type
const cache = ref<{
  overall: UserDiveStats | null
  year: UserDiveStatsByYear | null
  site: UserDiveStatsBySite[] | null
  'site-type': UserDiveStatsBySiteType[] | null
  'water-type': UserDiveStatsByWaterType[] | null
  buddy: UserDiveStatsByBuddy[] | null
  'buddy-roles': BuddyRoleStats | null
  base: UserDiveStatsByBaseConfiguration[] | null
  tag: UserDiveStatsByTag[] | null
}>({
  overall: null,
  year: null,
  site: null,
  'site-type': null,
  'water-type': null,
  buddy: null,
  'buddy-roles': null,
  base: null,
  tag: null,
})

const overallStats = computed(() => cache.value.overall)
const yearStats = computed(() => cache.value.year || [])
const siteStats = computed(() => cache.value.site || [])
const siteTypeStats = computed(() => cache.value['site-type'] || [])
const waterTypeStats = computed(() => cache.value['water-type'] || [])
const buddyStats = computed(() => cache.value.buddy || [])
const buddyRoleStats = computed(() => cache.value['buddy-roles'])
const baseStats = computed(() => cache.value.base || [])
const tagStats = computed(() => cache.value.tag || [])

// Tag combination filter state
const selectedTagFilter = ref<Set<number>>(new Set())
const tagFilterStats = ref<UserDiveStats | null>(null)
const tagFilterLoading = ref(false)

const selectedTagNames = computed(() =>
  tagStats.value
    .filter((item) => selectedTagFilter.value.has(item.key.id))
    .map((item) => item.key.name)
    .join(' + '),
)

const toggleTagFilter = async (tagId: number) => {
  const next = new Set(selectedTagFilter.value)
  if (next.has(tagId)) {
    next.delete(tagId)
  } else {
    next.add(tagId)
  }
  selectedTagFilter.value = next
  if (next.size === 0) {
    tagFilterStats.value = null
    return
  }
  tagFilterLoading.value = true
  try {
    const params = [...next].map((id) => `tagIds=${id}`).join('&')
    const res = await getWithToken<UserDiveStats>(`/v1/stats/tags?${params}`)
    tagFilterStats.value = res.data
  } catch {
    tagFilterStats.value = null
  } finally {
    tagFilterLoading.value = false
  }
}

const baseConfigLabel = (key: BaseConfiguration | null) =>
  key ? BASE_CONFIGURATION_LABELS[key] : 'Not specified'
const siteTypeLabel = (key: string) => DIVE_SITE_TYPE_LABELS[key as DiveSiteType] ?? key
const waterTypeLabel = (key: string) =>
  key === 'UNSPECIFIED' ? 'Not specified' : (WATER_TYPE_LABELS[key as WaterType] ?? key)

const selectStat = async (stat: StatType) => {
  // Ignore if clicking the same stat that's already selected
  if (selectedStat.value === stat) {
    return
  }

  selectedStat.value = stat

  // Update URL query parameter
  router.push({ name: 'Stats', query: { type: stat } })

  // If already cached, don't reload
  if (cache.value[stat] !== null) {
    return
  }

  await loadStat(stat)
}

const loadStat = async (stat: StatType) => {
  loading.value = true
  error.value = null
  offlineUnavailable.value = false

  try {
    let url = '/v1/stats'
    if (stat === 'year') {
      url += '/year'
    } else if (stat === 'site') {
      url += '/dive-site'
    } else if (stat === 'site-type') {
      url += '/site-type'
    } else if (stat === 'water-type') {
      url += '/water-type'
    } else if (stat === 'buddy') {
      url += '/buddy'
    } else if (stat === 'buddy-roles') {
      url += '/buddy-roles'
    } else if (stat === 'base') {
      url += '/base-configuration'
    } else if (stat === 'tag') {
      url += '/by-tag'
    }

    type StatsResponse =
      | UserDiveStats
      | UserDiveStatsByYear
      | UserDiveStatsBySite[]
      | UserDiveStatsBySiteType[]
      | UserDiveStatsByBuddy[]
      | BuddyRoleStats
      | UserDiveStatsByBaseConfiguration[]
      | UserDiveStatsByTag[]
    const response = await getWithToken<StatsResponse>(url)

    if (stat === 'overall') {
      cache.value.overall = response.data as UserDiveStats
    } else if (stat === 'year') {
      cache.value.year = response.data as UserDiveStatsByYear
    } else if (stat === 'site') {
      cache.value.site = response.data as UserDiveStatsBySite[]
    } else if (stat === 'site-type') {
      cache.value['site-type'] = response.data as UserDiveStatsBySiteType[]
    } else if (stat === 'water-type') {
      cache.value['water-type'] = response.data as UserDiveStatsByWaterType[]
    } else if (stat === 'buddy') {
      cache.value.buddy = response.data as UserDiveStatsByBuddy[]
    } else if (stat === 'buddy-roles') {
      cache.value['buddy-roles'] = response.data as BuddyRoleStats
    } else if (stat === 'base') {
      cache.value.base = response.data as UserDiveStatsByBaseConfiguration[]
    } else if (stat === 'tag') {
      cache.value.tag = response.data as UserDiveStatsByTag[]
    }
  } catch (err) {
    if (isOfflineError(err)) offlineUnavailable.value = true
    else error.value = err instanceof Error ? err.message : 'Failed to load statistics'
  } finally {
    loading.value = false
  }
}

const getInitialStatType = (): StatType => {
  const queryType = route.query.type as string | undefined
  if (queryType && STAT_TYPES.includes(queryType as StatType)) {
    return queryType as StatType
  }
  return 'overall'
}

// 'n'/'p' step through STAT_TYPES one tab at a time, clamped at either end rather than wrapping -
// same convention as the dive list's page-forward/back and the timeline's metric-cycling.
const cycleStat = (direction: 1 | -1) => {
  const currentIndex = STAT_TYPES.indexOf(selectedStat.value)
  const nextIndex = clampedCycleIndex(currentIndex, STAT_TYPES.length, direction)
  const next = STAT_TYPES[nextIndex]!
  if (next !== selectedStat.value) {
    selectStat(next)
  }
}

const handleStatsKeydown = (event: KeyboardEvent) => {
  if (isTypingTarget(event.target)) return
  if (event.ctrlKey || event.metaKey) return

  if (event.key.toLowerCase() === 'n') {
    cycleStat(1)
  }
  if (event.key.toLowerCase() === 'p') {
    cycleStat(-1)
  }
  // 1-9 jump straight to a tab by its position, same fixed order as STAT_TYPES/n/p.
  if (/^[1-9]$/.test(event.key)) {
    const stat = STAT_TYPES[Number(event.key) - 1]
    if (stat) selectStat(stat)
  }
}

onMounted(() => {
  // Load stat from query param or default to overall
  const initialStat = getInitialStatType()
  selectedStat.value = initialStat
  loadStat(initialStat)
  window.addEventListener('keydown', handleStatsKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleStatsKeydown)
})

// Watch for query parameter changes (e.g., browser back/forward)
watch(
  () => route.query.type,
  () => {
    const stat = getInitialStatType()
    selectedStat.value = stat
    loadStat(stat)
  },
)
</script>
