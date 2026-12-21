<template>
  <div v-if="fullscreen" class="graph-modal-overlay">
    <!-- A portrait screen gets the card turned sideways: a dive profile only reads as a wide
         chart, and rotation lock / iOS (no orientation.lock()) would otherwise keep it tall. -->
    <div class="graph-modal-card fullscreen" :class="{ rotated: rotateToLandscape }">
      <div class="w-full h-full flex flex-col overflow-hidden">
        <!-- Header with responsive layout -->
        <div class="px-3 pb-0 shrink-0" :class="shortScreen ? 'pt-2' : 'pt-3'">
          <!-- Controls row - always visible -->
          <div
            class="flex flex-wrap items-center justify-center gap-3"
            :class="shortScreen ? 'mb-1' : 'mb-3'"
          >
            <FullscreenGraphControls
              :profiles="profiles"
              :visible-profiles="visibleProfiles"
              v-model:show-segments="showSegments"
              @close="handleClose"
              @toggle-profile="toggleProfile"
            />
            <button
              v-if="shortScreen"
              type="button"
              class="px-3 py-1.5 text-xs rounded-full border bg-white/80 dark:bg-gray-800/80"
              :aria-expanded="showShortScreenMetrics"
              @click="showShortScreenMetrics = !showShortScreenMetrics"
            >
              <i class="fa-solid fa-sliders mr-1"></i>Metrics
            </button>
          </div>

          <!-- Grid layout for larger screens, single column for small. A short (phone landscape)
               screen keeps it behind the Metrics button, floating over the chart, so the chart
               gets the height. -->
          <div
            v-show="!shortScreen || showShortScreenMetrics"
            class="grid grid-cols-1 xl:grid-cols-[minmax(200px,1fr)_auto_1fr] gap-4"
            :class="
              shortScreen
                ? 'absolute z-30 left-3 right-3 top-12 max-h-[75%] overflow-y-auto rounded-lg shadow-2xl'
                : ''
            "
          >
            <!-- Left column: Empty spacer (hidden on small screens) -->
            <div class="hidden xl:block"></div>

            <!-- Center column: MetricsControlPanel -->
            <div>
              <MetricsControlPanel
                v-model:selected-profiles="selectedProfiles"
                :profiles-count="profiles.length"
                :visible-profiles="visibleProfiles"
                @toggle-profile="toggleProfile"
                v-model:show-temp="showTemp"
                v-model:show-segments="showSegments"
                v-model:show-grid="showGrid"
                v-model:show-ndl="showNdl"
                v-model:show-tts="showTts"
                v-model:show-otu="showOtu"
                v-model:show-cns="showCns"
                v-model:show-gf="showGf"
                v-model:show-po2-measured="showPo2Measured"
                v-model:show-po2-calculated="showPo2Calculated"
                v-model:show-po2-setpoint="showPo2Setpoint"
                v-model:show-rmv="showRmv"
                v-model:show-gas-o2="showGasO2"
                v-model:show-gas-n2="showGasN2"
                v-model:show-gas-he="showGasHe"
                v-model:show-deco-zone="showDecoZone"
                v-model:extra-profile-metrics="extraProfileMetrics"
                :per-profile-availability="perProfileAvailability"
                :disable-temp="!combinedMetricsAvailability.hasTemp"
                :disable-ndl="!combinedMetricsAvailability.hasNdl"
                :disable-tts="!combinedMetricsAvailability.hasTts"
                :disable-otu="!combinedMetricsAvailability.hasOtu"
                :disable-cns="!combinedMetricsAvailability.hasCns"
                :disable-gf="!combinedMetricsAvailability.hasGf"
                :disable-po2-measured="!combinedMetricsAvailability.hasPo2Measured"
                :disable-po2-calculated="!combinedMetricsAvailability.hasPo2Calculated"
                :disable-po2-setpoint="!combinedMetricsAvailability.hasPo2Setpoint"
                :disable-rmv="!combinedMetricsAvailability.hasRmv"
                :disable-gas-o2="!combinedMetricsAvailability.hasGasO2"
                :disable-gas-n2="!combinedMetricsAvailability.hasGasN2"
                :disable-gas-he="!combinedMetricsAvailability.hasGasHe"
                :disable-deco-zone="!combinedMetricsAvailability.hasDeco"
                :show-segments-toggle="true"
                :start-expanded="shortScreen"
                :class="{ 'mb-0!': shortScreen }"
                v-model:left-axis-metric="leftAxisMetric"
                v-model:right-axis-metric="rightAxisMetric"
              />
            </div>

            <!-- Right column: trim trigger (empty spacer on small screens where it has no room) -->
            <div class="hidden xl:flex justify-start">
              <button
                v-if="!readOnly"
                type="button"
                :disabled="trimProfileId !== null"
                class="px-3 py-1.5 text-xs rounded-full border bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                @click="startTrimming"
              >
                <i class="fa-solid fa-scissors mr-1"></i>Trim profile
              </button>
              <button
                v-if="!readOnly && trimResetProfile"
                type="button"
                :disabled="trimProfileId !== null || trimResetBusy"
                :aria-busy="trimResetBusy || undefined"
                :title="TRIM_RESET_TITLE"
                class="ml-2 px-3 py-1.5 text-xs rounded-full border bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                @click="resetTrim"
              >
                <i class="fa-solid fa-rotate-left mr-1"></i>{{ trimResetBusy ? 'Resetting…' : 'Reset trim' }}
              </button>
            </div>
          </div>
        </div>

        <!-- min-h-0: a flex item won't shrink below its content, so without it the SVG's
             previous height kept the chart from ever getting shorter (rotation, smaller window). -->
        <div class="graph-area flex-1 min-h-0 overflow-hidden relative p-3">
          <DiveGraph
            :profiles="profiles"
            :visible-profiles="visibleProfiles"
            :dive-id="diveId"
            :show-temp="showTemp"
            :show-segments="showSegments"
            :show-grid="showGrid"
            :show-ndl="showNdl"
            :show-tts="showTts"
            :show-otu="showOtu"
            :show-cns="showCns"
            :show-gf="showGf"
            :show-po2-measured="showPo2Measured"
            :show-po2-calculated="showPo2Calculated"
            :show-po2-setpoint="showPo2Setpoint"
            :show-rmv="showRmv"
            :show-gas-o2="showGasO2"
            :show-gas-n2="showGasN2"
            :show-gas-he="showGasHe"
            :show-deco-zone="showDecoZone"
            :extra-profile-metrics="extraProfileMetrics"
            :trim-profile-id="trimProfileId"
            :trim-busy="trimBusy"
            trim-toolbar-inline
            @trim-confirmed="confirmTrimming"
            @trim-cancelled="cancelTrimming"
            @trim-profile-changed="startTrimmingProfile"
            :has-temp="combinedMetricsAvailability.hasTemp"
            :has-ndl="combinedMetricsAvailability.hasNdl"
            :has-tts="combinedMetricsAvailability.hasTts"
            :has-otu="combinedMetricsAvailability.hasOtu"
            :has-cns="combinedMetricsAvailability.hasCns"
            :has-gf="combinedMetricsAvailability.hasGf"
            :has-po2-measured="combinedMetricsAvailability.hasPo2Measured"
            :has-po2-calculated="combinedMetricsAvailability.hasPo2Calculated"
            :has-po2-setpoint="combinedMetricsAvailability.hasPo2Setpoint"
            :has-rmv="combinedMetricsAvailability.hasRmv"
            :has-gas-o2="combinedMetricsAvailability.hasGasO2"
            :has-gas-n2="combinedMetricsAvailability.hasGasN2"
            :has-gas-he="combinedMetricsAvailability.hasGasHe"
            :has-deco="combinedMetricsAvailability.hasDeco"
            :selected-profiles="selectedProfiles"
            :external-hover-time-ms="sharedHoverTimeMs"
            @hover-time-change="sharedHoverTimeMs = $event"
            v-model:left-axis-metric="leftAxisMetric"
            v-model:right-axis-metric="rightAxisMetric"
          />
        </div>

        <div class="shrink-0 px-3 pb-3">
          <AscentRatePanel
            :profiles="profiles"
            :dive-id="diveId"
            :visible-profiles="visibleProfiles"
            :selected-profiles="selectedProfiles"
            :external-hover-time-ms="sharedHoverTimeMs"
            @hover-time-change="sharedHoverTimeMs = $event"
          />
        </div>
      </div>
    </div>
  </div>

  <!-- Embedded view -->
  <div v-else class="w-full">
    <!-- flex-wrap: a justify-end row that can't wrap overflows off the *left* edge on a phone. -->
    <div v-if="!minimal" class="flex flex-wrap items-center justify-end px-2 sm:px-4 mb-2 gap-2">
      <ProfileSelector
        v-if="profiles.length > 1"
        :profiles="profiles"
        :visible-profiles="visibleProfiles"
        @toggle-profile="toggleProfile"
        @open-align-modal="showAlignmentModal = true"
      />
      <AnalyticsToggle v-model:show-segments="showSegments" />
      <button
        v-if="!readOnly"
        type="button"
        :disabled="trimProfileId !== null"
        class="px-3 py-1 text-xs rounded-full border whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
        :style="{ borderColor: 'rgba(209,213,219,0.8)' }"
        @click="startTrimming"
      >
        <i class="fa-solid fa-scissors mr-1"></i>Trim profile
      </button>
      <button
        v-if="!readOnly && trimResetProfile"
        type="button"
        :disabled="trimProfileId !== null || trimResetBusy"
        :aria-busy="trimResetBusy || undefined"
        :title="TRIM_RESET_TITLE"
        class="px-3 py-1 text-xs rounded-full border whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
        :style="{ borderColor: 'rgba(209,213,219,0.8)' }"
        @click="resetTrim"
      >
        <i class="fa-solid fa-rotate-left mr-1"></i>{{ trimResetBusy ? 'Resetting…' : 'Reset trim' }}
      </button>
    </div>
    <MetricsControlPanel
      v-if="!minimal"
      class="px-3 sm:px-4 mb-2"
      v-model:selected-profiles="selectedProfiles"
      :profiles-count="profiles.length"
      :visible-profiles="visibleProfiles"
      @toggle-profile="toggleProfile"
      v-model:show-temp="showTemp"
      v-model:show-segments="showSegments"
      v-model:show-grid="showGrid"
      v-model:show-ndl="showNdl"
      v-model:show-tts="showTts"
      v-model:show-otu="showOtu"
      v-model:show-cns="showCns"
      v-model:show-gf="showGf"
      v-model:show-po2-measured="showPo2Measured"
      v-model:show-po2-calculated="showPo2Calculated"
      v-model:show-po2-setpoint="showPo2Setpoint"
      v-model:show-rmv="showRmv"
      v-model:show-gas-o2="showGasO2"
      v-model:show-gas-n2="showGasN2"
      v-model:show-gas-he="showGasHe"
      v-model:show-deco-zone="showDecoZone"
      v-model:extra-profile-metrics="extraProfileMetrics"
      :per-profile-availability="perProfileAvailability"
      :disable-temp="!combinedMetricsAvailability.hasTemp"
      :disable-ndl="!combinedMetricsAvailability.hasNdl"
      :disable-tts="!combinedMetricsAvailability.hasTts"
      :disable-otu="!combinedMetricsAvailability.hasOtu"
      :disable-cns="!combinedMetricsAvailability.hasCns"
      :disable-gf="!combinedMetricsAvailability.hasGf"
      :disable-po2-measured="!combinedMetricsAvailability.hasPo2Measured"
      :disable-po2-calculated="!combinedMetricsAvailability.hasPo2Calculated"
      :disable-po2-setpoint="!combinedMetricsAvailability.hasPo2Setpoint"
      :disable-rmv="!combinedMetricsAvailability.hasRmv"
      :disable-gas-o2="!combinedMetricsAvailability.hasGasO2"
      :disable-gas-n2="!combinedMetricsAvailability.hasGasN2"
      :disable-gas-he="!combinedMetricsAvailability.hasGasHe"
      :disable-deco-zone="!combinedMetricsAvailability.hasDeco"
      :show-segments-toggle="false"
      v-model:left-axis-metric="leftAxisMetric"
      v-model:right-axis-metric="rightAxisMetric"
    />
    <div class="relative" :class="minimal ? 'h-56 sm:h-72 md:h-96' : 'h-64 sm:h-80 md:h-100 lg:h-125'">
      <DiveGraph
        :profiles="profiles"
        :visible-profiles="visibleProfiles"
        :dive-id="diveId"
        :show-temp="showTemp"
        :show-segments="showSegments"
        :show-grid="showGrid"
        :show-ndl="showNdl"
        :show-tts="showTts"
        :show-otu="showOtu"
        :show-cns="showCns"
        :show-gf="showGf"
        :show-po2-measured="showPo2Measured"
        :show-po2-calculated="showPo2Calculated"
        :show-po2-setpoint="showPo2Setpoint"
        :show-rmv="showRmv"
        :show-gas-o2="showGasO2"
        :show-gas-n2="showGasN2"
        :show-gas-he="showGasHe"
        :trim-profile-id="minimal ? null : trimProfileId"
        :trim-busy="trimBusy"
        @trim-confirmed="confirmTrimming"
        @trim-cancelled="cancelTrimming"
        @trim-profile-changed="startTrimmingProfile"
        :show-deco-zone="showDecoZone"
        :extra-profile-metrics="extraProfileMetrics"
        :has-temp="combinedMetricsAvailability.hasTemp"
        :has-ndl="combinedMetricsAvailability.hasNdl"
        :has-tts="combinedMetricsAvailability.hasTts"
        :has-otu="combinedMetricsAvailability.hasOtu"
        :has-cns="combinedMetricsAvailability.hasCns"
        :has-gf="combinedMetricsAvailability.hasGf"
        :has-po2-measured="combinedMetricsAvailability.hasPo2Measured"
        :has-po2-calculated="combinedMetricsAvailability.hasPo2Calculated"
        :has-po2-setpoint="combinedMetricsAvailability.hasPo2Setpoint"
        :has-rmv="combinedMetricsAvailability.hasRmv"
        :has-gas-o2="combinedMetricsAvailability.hasGasO2"
        :has-gas-n2="combinedMetricsAvailability.hasGasN2"
        :has-gas-he="combinedMetricsAvailability.hasGasHe"
        :has-deco="combinedMetricsAvailability.hasDeco"
        :selected-profiles="selectedProfiles"
        :external-hover-time-ms="sharedHoverTimeMs"
        @hover-time-change="sharedHoverTimeMs = $event"
        v-model:left-axis-metric="leftAxisMetric"
        v-model:right-axis-metric="rightAxisMetric"
      />
    </div>
    <AscentRatePanel
      v-if="!minimal"
      class="mt-2"
      :profiles="profiles"
      :dive-id="diveId"
      :visible-profiles="visibleProfiles"
      :selected-profiles="selectedProfiles"
      :external-hover-time-ms="sharedHoverTimeMs"
      @hover-time-change="sharedHoverTimeMs = $event"
    />
  </div>

  <ProfileAlignmentModal
    :zone-id="zoneId"
    v-if="!minimal"
    :profiles="profiles"
    :dive-id="diveId"
    :is-open="showAlignmentModal"
    @close="showAlignmentModal = false"
    @aligned="handleProfilesAligned"
  />
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, toRef, computed, watch } from 'vue'
import { toast } from 'vue-sonner'
import { extractErrorDetail } from '@/lib/utils/apiErrors'
import MetricsControlPanel from '@/components/dive/view/MetricsControlPanel.vue'
import DiveGraph from '@/components/dive/view/DiveGraph.vue'
import ProfileAlignmentModal from '@/components/dive/view/ProfileAlignmentModal.vue'
import AnalyticsToggle from '@/components/dive/view/AnalyticsToggle.vue'
import ProfileSelector from '@/components/dive/view/ProfileSelector.vue'
import AscentRatePanel from '@/components/dive/view/AscentRatePanel.vue'
import FullscreenGraphControls from '@/components/dive/view/FullscreenGraphControls.vue'
import { useDiveGraphMetrics } from '@/composables/useDiveGraphMetrics'
import { useDiveGraphStore } from '@/stores/diveGraph'
import { useApi } from '@/composables/useApi'
import { useReadOnlyMode } from '@/composables/useReadOnlyMode'
import { useProfileTrimming } from '@/composables/useProfileTrimming'
import {
  applyMetricPreferences,
  computeSensibleMetricDefaults,
  metricAvailable,
  REMEMBERED_METRICS,
  type Po2Selection,
  type RememberedMetric,
} from '@/lib/graph/metricDefaults'
import type { Dive, DiveProfile, TimeRange, TrimSelection } from '@/lib/types/dive'
import type { AxisUnitGroup, ProfileMetricVisibility } from '@/lib/types/graph'

interface Props {
  zoneId?: string | null
  profiles: DiveProfile[]
  diveId: number
  fullscreen?: boolean
  /** Just the profile chart with sensible default metrics - no control panel, ascent-rate panel,
   * trim or alignment. Used as a read-only reference on the edit page. */
  minimal?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  fullscreen: false,
  minimal: false,
})

const visibleProfiles = ref<boolean[]>([])
const selectedProfiles = ref<number[]>([0])
// Per-profile metric overrides for every profile except the first - set per dive from the data
// and the diver's remembered secondary-profile choices (see applySensibleMetricDefaults).
const extraProfileMetrics = ref<ProfileMetricVisibility>({})
const isClosing = ref(false)
const historyEntryAdded = ref(false)
const { readOnly } = useReadOnlyMode()
const { postWithToken } = useApi()

// Which profile is currently being trimmed (drag-handle mode on the chart) - null when not
// trimming. Always the currently-selected profile, so this works the same whether the dive has
// one profile (the common case) or several (where selectedProfiles picks which).
const { trimProfileId, startTrimming: startTrimmingProfile, cancelTrimming } = useProfileTrimming()
const trimBusy = ref(false)

const profilesRef = toRef(props, 'profiles')
const {
  showTemp,
  showSegments,
  showGrid,
  showNdl,
  showTts,
  showOtu,
  showCns,
  showGf,
  showPo2Measured,
  showPo2Calculated,
  showPo2Setpoint,
  showRmv,
  showGasO2,
  showGasN2,
  showGasHe,
  showDecoZone,
  getCombinedMetricAvailability,
  getProfileMetricAvailability,
  getProfileMetricCounts,
} = useDiveGraphMetrics(profilesRef)
const graphStore = useDiveGraphStore()

const leftAxisMetric = ref<AxisUnitGroup>('depth')
const rightAxisMetric = ref<AxisUnitGroup>('temp')

// Shared between the main profile chart and the ascent-rate panel so hovering either one shows
// a synced crosshair/tooltip on both, at the same point in time.
const sharedHoverTimeMs = ref<number | null>(null)

const toggleProfile = (idx: number) => {
  visibleProfiles.value[idx] = !visibleProfiles.value[idx]
}

// Exposed for DiveView's 1-9 number-key shortcut - jumps the "Tooltip Profile" selection straight
// to profile idx, same effect as clicking its numbered button in MetricsControlPanel. A no-op for
// an out-of-range or currently-hidden profile, rather than selecting nothing.
const selectTooltipProfile = (idx: number) => {
  if (idx < 0 || idx >= props.profiles.length) return
  if (visibleProfiles.value[idx] === false) return
  selectedProfiles.value = [idx]
}

const showAlignmentModal = ref(false)

const handleProfilesAligned = (updatedDive: Dive) => {
  // Emit the updated dive to parent so it can refresh
  emit('profiles-aligned', updatedDive)
}

// The preferred calculated PO2 source. Measured PO2 is intentionally independent per profile:
// a dive may contain two CCRs, each with its own sensor stream.
const po2Selection = ref<Po2Selection>(null)

const combinedMetricsAvailability = computed(() => {
  // Get indices of visible profiles
  const visibleIndices = visibleProfiles.value
    .map((visible, idx) => (visible ? idx : -1))
    .filter((idx) => idx >= 0)

  // Return combined availability for all visible profiles
  const base = getCombinedMetricAvailability(visibleIndices.length > 0 ? visibleIndices : [0])
  const sel = po2Selection.value
  // The primary row's PO2 checkboxes only ever affect profile 0's own line (see DiveGraph.vue) -
  // so they're only worth enabling when profile 0 itself is the dive's selected best PO2 source.
  return {
    ...base,
    hasPo2Measured: base.hasPo2Measured,
    hasPo2Calculated:
      sel?.profileIdx === 0 && sel.metric === 'po2Calculated' ? base.hasPo2Calculated : false,
    hasPo2Setpoint: sel?.profileIdx === 0 ? base.hasPo2Setpoint : false,
  }
})

// One entry per profile (not just visible ones - the "Extra metrics for profile" picker in
// MetricsControlPanel can target any profile index) so its per-profile checkboxes can disable
// individually instead of all sharing the same "available in *some* visible profile" flag that
// combinedMetricsAvailability above provides for the primary Metrics row.
const perProfileAvailability = computed(() =>
  props.profiles.map((_, idx) => {
    const availability = getProfileMetricAvailability(idx)
    const sel = po2Selection.value
    // Same "only the selected best PO2 source" restriction as combinedMetricsAvailability above,
    // applied per profile instead of per visible-set - a backup/standby computer's measured or
    // setpoint checkbox must not be independently toggleable just because it happens to have data,
    // since it reports the same PO2 the loop is already showing.
    return {
      ...availability,
      hasPo2Measured: availability.hasPo2Measured,
      hasPo2Calculated:
        sel?.profileIdx === idx && sel.metric === 'po2Calculated'
          ? availability.hasPo2Calculated
          : false,
      hasPo2Setpoint: sel?.profileIdx === idx ? availability.hasPo2Setpoint : false,
    }
  }),
)

// Safety net only: a metric whose data disappears entirely (e.g. every profile carrying it just
// got hidden via the profile toggles) gets switched off so the graph doesn't try to draw an empty
// line. This must NOT also re-enable a metric just because it's available again - that was the
// previous behavior here, and it meant re-toggling a profile's visibility (or even just the
// combinedMetricsAvailability recompute that follows from it) would silently flip metrics the user
// had deliberately turned off back on, over and over, for as long as the dive stayed open. Turning
// a metric ON by default is entirely computeSensibleMetricDefaults's job below, and that only runs
// once per dive (when props.profiles itself changes), not on every visibility toggle.
watch(
  () => combinedMetricsAvailability.value,
  (availability) => {
    if (!availability.hasTemp) showTemp.value = false
    if (!availability.hasNdl) showNdl.value = false
    if (!availability.hasTts) showTts.value = false
    if (!availability.hasOtu) showOtu.value = false
    if (!availability.hasCns) showCns.value = false
    if (!availability.hasGf) showGf.value = false
    if (!availability.hasPo2Measured) showPo2Measured.value = false
    if (!availability.hasPo2Calculated) showPo2Calculated.value = false
    if (!availability.hasPo2Setpoint) showPo2Setpoint.value = false
    if (!availability.hasRmv) showRmv.value = false
    if (!availability.hasGasO2) showGasO2.value = false
    if (!availability.hasGasN2) showGasN2.value = false
    if (!availability.hasGasHe) showGasHe.value = false
    if (!availability.hasDeco) showDecoZone.value = false
  },
  { deep: true },
)

// The primary row's show* ref per remembered metric, so defaults + the diver's remembered choices
// can be applied (and user toggles recorded) with one loop instead of one line per metric.
const primaryShowRefs: Record<RememberedMetric, typeof showTemp> = {
  temp: showTemp,
  ndl: showNdl,
  tts: showTts,
  gf: showGf,
  cns: showCns,
  otu: showOtu,
  rmv: showRmv,
  deco: showDecoZone,
  po2Measured: showPo2Measured,
  po2Calculated: showPo2Calculated,
  po2Setpoint: showPo2Setpoint,
  gasO2: showGasO2,
  gasN2: showGasN2,
  gasHe: showGasHe,
}

// Per dive: data-driven defaults (see computeSensibleMetricDefaults - primary-profile-has-data
// gates the primary row, a richer secondary profile gets opted in, gas fractions and setpoint start
// off), overridden by whatever the diver last chose where this dive has the data for it (see
// applyMetricPreferences). Toggles made while applying aren't recorded as the diver's choice.
let applyingDefaults = false
const applySensibleMetricDefaults = () => {
  const defaults = computeSensibleMetricDefaults(
    props.profiles.map((_, idx) => getProfileMetricCounts(idx)),
  )
  const applied = applyMetricPreferences(
    defaults,
    graphStore.metricPreferences,
    props.profiles.map((_, idx) => {
      const availability = getProfileMetricAvailability(idx)
      return (metric: RememberedMetric) => metricAvailable(availability, metric)
    }),
  )
  applyingDefaults = true
  try {
    for (const metric of REMEMBERED_METRICS) {
      primaryShowRefs[metric].value = applied.show[metric]
    }
    extraProfileMetrics.value = applied.extraProfileMetrics
    lastExtraProfileMetrics = JSON.parse(JSON.stringify(applied.extraProfileMetrics))
    po2Selection.value = defaults.po2Selection
  } finally {
    applyingDefaults = false
  }
}

// Remember the diver's own toggles - synchronous, so the applyingDefaults guard sees them.
for (const metric of REMEMBERED_METRICS) {
  watch(
    primaryShowRefs[metric],
    (shown) => {
      if (!applyingDefaults) graphStore.rememberMetric('primary', metric, shown)
    },
    { flush: 'sync' },
  )
}
let lastExtraProfileMetrics: ProfileMetricVisibility = {}
watch(
  extraProfileMetrics,
  (current) => {
    const previous = lastExtraProfileMetrics
    lastExtraProfileMetrics = JSON.parse(JSON.stringify(current))
    if (applyingDefaults) return
    const indices = new Set([...Object.keys(previous), ...Object.keys(current)].map(Number))
    for (const idx of indices) {
      if (idx === 0) continue
      for (const metric of REMEMBERED_METRICS) {
        if (metric === 'deco') continue
        const was = previous[idx]?.[metric] ?? false
        const now = current[idx]?.[metric] ?? false
        if (was !== now) graphStore.rememberMetric('secondary', metric, now)
      }
    }
  },
  { deep: true, flush: 'sync' },
)

// Keyed on diveId, not the profiles array reference - a trim/merge/align on the *same* dive
// replaces that array too, and re-running this there would blow away extra-profile choices the
// user just made in this same viewing session. Opening a genuinely different dive is what should
// reset to fresh, data-driven defaults.
watch(() => props.diveId, applySensibleMetricDefaults, { immediate: true })

// Watch for changes to visibleProfiles and remove disabled profiles from selectedProfiles
watch(
  () => visibleProfiles.value,
  () => {
    // Filter out disabled profiles from selectedProfiles
    selectedProfiles.value = selectedProfiles.value.filter(
      (idx) => idx >= 0 && idx < visibleProfiles.value.length && visibleProfiles.value[idx],
    )
    // If no profiles are selected, select the first visible one
    if (selectedProfiles.value.length === 0) {
      const firstVisible = visibleProfiles.value.findIndex((visible) => visible)
      if (firstVisible >= 0) {
        selectedProfiles.value = [firstVisible]
      }
    }
  },
)

const emit = defineEmits<{
  close: []
  'profiles-aligned': [updatedDive: Dive]
  'profile-trimmed': [updatedDive: Dive]
}>()

const startTrimming = () => {
  const profile = props.profiles[selectedProfiles.value[0] ?? 0]
  if (profile) startTrimmingProfile(profile.id)
}

// The profile Trim acts on, when its saved trim can be undone from the stored original file.
const trimResetProfile = computed(() => {
  const profile = props.profiles[selectedProfiles.value[0] ?? 0]
  return profile?.trimResettable ? profile : null
})
const trimResetBusy = ref(false)
const TRIM_RESET_TITLE =
  'Undo the saved trim and cuts - the whole recording is read again from the stored original file'

const resetTrim = async () => {
  const profile = trimResetProfile.value
  if (!profile || trimResetBusy.value) return
  trimResetBusy.value = true
  try {
    const res = await postWithToken<Dive>(
      `/v1/dives/${props.diveId}/profiles/${profile.id}/trim/reset`,
    )
    toast.success('Trim undone - the whole profile is back')
    emit('profile-trimmed', res.data)
  } catch (err) {
    console.error('Failed to reset trim', err)
    toast.error(`Failed to reset trim: ${extractErrorDetail(err)}`, { duration: 8000 })
  } finally {
    trimResetBusy.value = false
  }
}

const confirmTrimming = async (range: { profileId: number } & TrimSelection) => {
  if (trimBusy.value) return
  trimBusy.value = true
  try {
    const res = await postWithToken<
      Dive,
      { trimStart: number; trimEnd: number; cuts: TimeRange[] }
    >(`/v1/dives/${props.diveId}/profiles/${range.profileId}/trim`, {
      trimStart: range.start,
      trimEnd: range.end,
      cuts: range.cuts,
    })
    toast.success('Profile trimmed')
    emit('profile-trimmed', res.data)
  } catch (err) {
    console.error('Failed to trim profile', err)
    toast.error(`Failed to trim profile: ${extractErrorDetail(err)}`, { duration: 8000 })
  } finally {
    trimBusy.value = false
    trimProfileId.value = null
  }
}

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.fullscreen) {
    e.preventDefault()
    handleClose()
  }
}

const handleClose = async () => {
  if (isClosing.value) return
  isClosing.value = true
  await unlockOrientation()
  await exitFullscreen()
  if (historyEntryAdded.value) {
    window.history.back()
  } else {
    emit('close')
  }
}

const onPopState = async () => {
  if (!props.fullscreen || isClosing.value) return
  isClosing.value = true
  await unlockOrientation()
  await exitFullscreen()
  emit('close')
}

const onFullscreenChange = () => {
  const inFullscreen = Boolean(document.fullscreenElement)
  if (!inFullscreen && !isClosing.value) {
    isClosing.value = true
    emit('close')
  }
}

const enterFullscreen = async () => {
  if (typeof document === 'undefined') return
  const el = document.documentElement
  if (!document.fullscreenElement && el.requestFullscreen) {
    try {
      await el.requestFullscreen()
    } catch {
      /* ignore */
    }
  }
}

const exitFullscreen = async () => {
  if (typeof document === 'undefined') return
  if (document.fullscreenElement && document.exitFullscreen) {
    try {
      await document.exitFullscreen()
    } catch {
      /* ignore */
    }
  }
}

const lockLandscape = async () => {
  if (typeof screen === 'undefined') {
    return false
  }
  const orientation: ScreenOrientation & { lock: (a: OrientationType) => Promise<void> } =
    screen.orientation as ScreenOrientation & { lock: (a: OrientationType) => Promise<void> }
  try {
    await orientation.lock('landscape-primary')
    return true
  } catch {
    return false
  }
}

const unlockOrientation = async () => {
  if (typeof screen === 'undefined' || !screen.orientation?.unlock) return
  try {
    screen.orientation.unlock()
  } catch {
    /* ignore */
  }
}

// Portrait viewport while fullscreen: rendered rotated instead (see the template). Where the
// landscape lock works (Android, in fullscreen) the viewport itself turns and this goes false.
// Set at setup, not on mount: the children (MetricsControlPanel's start-expanded) read them first.
const viewport = () =>
  typeof window === 'undefined' ? { w: 1024, h: 768 } : { w: window.innerWidth, h: window.innerHeight }
const isPortraitViewport = ref(viewport().h > viewport().w)
const rotateToLandscape = computed(() => props.fullscreen && isPortraitViewport.value)
// The card's own height (a rotated card's is the screen's width): below 500px the metrics panel
// moves behind a button - see the template.
const shortScreen = ref(Math.min(viewport().w, viewport().h) < 500)
const showShortScreenMetrics = ref(false)
const updateOrientation = () => {
  const { w, h } = viewport()
  isPortraitViewport.value = h > w
  shortScreen.value = Math.min(w, h) < 500
}

onMounted(() => {
  // Initialize all profiles as visible
  visibleProfiles.value = Array.from({ length: props.profiles.length }, () => true)

  // Initialize selectedProfiles to include all profiles
  selectedProfiles.value = Array.from({ length: props.profiles.length }, (_, idx) => idx)

  if (props.fullscreen) {
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('fullscreenchange', onFullscreenChange)
    window.addEventListener('orientationchange', updateOrientation)
    window.addEventListener('resize', updateOrientation)
    window.addEventListener('popstate', onPopState)
    if (typeof window !== 'undefined') {
      window.history.pushState({ fullscreen: true }, '')
      historyEntryAdded.value = true
    }
    if (typeof document !== 'undefined') {
      document.documentElement.classList.add('hide-header')
    }
    updateOrientation()
    enterFullscreen()
    lockLandscape()
  }
})

onBeforeUnmount(() => {
  if (props.fullscreen) {
    window.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('fullscreenchange', onFullscreenChange)
    window.removeEventListener('orientationchange', updateOrientation)
    window.removeEventListener('resize', updateOrientation)
    window.removeEventListener('popstate', onPopState)
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('hide-header')
    }
    unlockOrientation()
    exitFullscreen()
  }
})

// Lets a parent (e.g. a "review this trim suggestion" banner elsewhere on the page) open trim
// mode for a specific profile without duplicating the trim-state logic that already lives here.
defineExpose({ startTrimmingProfile, selectTooltipProfile })
</script>

<style scoped>
.graph-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 400;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: stretch;
  justify-content: stretch;
}

.graph-modal-card {
  position: relative;
  width: 100vw;
  height: 100dvh;
  background: var(--card-bg, #ffffff);
  border-radius: 0;
  box-shadow: none;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.control-btn {
  padding: 8px 12px;
  font-size: 14px;
  color: #fff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
  transition:
    background 0.2s,
    opacity 0.2s;
  display: flex;
  align-items: center;
  gap: 4px;
}

.close-btn {
  background: #dc2626;
}

.close-btn:hover {
  background: #b91c1c;
}

/* Long side along the screen's height, then turned a quarter clockwise into place. */
.graph-modal-card.rotated {
  position: absolute;
  top: 0;
  left: 0;
  width: 100dvh;
  height: 100vw;
  transform-origin: top left;
  transform: translateX(100vw) rotate(90deg);
}

[data-theme='dark'] .graph-modal-card {
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
}

.rotate-tip {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 6px 10px;
  border-radius: 9999px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 12px;
}

.control-btn.secondary {
  background: #0f766e;
}

.control-btn.secondary:hover {
  background: #0d5f59;
}

.profile-toggles {
  display: inline-flex;
  gap: 12px;
  align-items: center;
  padding: 6px 12px;
  border-radius: 9999px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 12px;
}

.profile-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
}

.profile-toggle input[type='checkbox'] {
  cursor: pointer;
  width: 14px;
  height: 14px;
  accent-color: #10b981;
}

.profile-toggle span {
  white-space: nowrap;
}

.graph-area {
  position: relative;
}

.checkbox-green {
  accent-color: #10b981;
}
</style>
