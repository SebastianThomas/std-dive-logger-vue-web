<template>
  <!-- Phones: one compact card per dive - the full table needs ~56rem and showed little more
       than the number and name without sideways scrolling. -->
  <div class="sm:hidden">
    <div class="flex flex-wrap items-center gap-2 mb-2 text-xs">
      <StyledCheckbox
        :model-value="selectedIds.length === dives.length && dives.length > 0"
        title="Select all"
        @update:model-value="$emit('toggle-all')"
      />
      <span class="text-gray-500 dark:text-gray-400">Sort</span>
      <button
        v-for="col in sortableColumns"
        :key="col.label"
        type="button"
        :disabled="!!searchQuery.trim()"
        :class="[
          'px-2.5 py-1 rounded-full border disabled:opacity-50',
          sortColumn === col.serverCol
            ? 'bg-sky-600 text-white border-sky-600'
            : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200',
        ]"
        @click="$emit('sort', col.serverCol)"
      >
        {{ col.label === '#' ? 'Number' : col.label }}
        <template v-if="sortColumn === col.serverCol && !searchQuery.trim()">
          {{ sortDirection === 'ASCENDING' ? '▲' : '▼' }}
        </template>
      </button>
    </div>
    <ul
      class="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden bg-white divide-y divide-gray-200 dark:divide-gray-700"
      :class="refreshingClass"
      :aria-busy="isLoading"
    >
      <li
        v-for="dive in dives"
        :key="dive.id"
        :class="[
          'flex items-center gap-2.5 px-2 py-2 min-h-14 cursor-pointer border-l-4',
          selectedIds.includes(dive.id)
            ? 'bg-sky-100 dark:bg-sky-900 border-l-sky-500 dark:border-l-sky-400'
            : dive.user.id !== myUserId
              ? 'bg-gray-50 dark:bg-gray-800 border-l-transparent'
              : 'border-l-transparent',
          dive.id === focusedId ? 'ring-2 ring-inset ring-blue-500 dark:ring-blue-400' : '',
        ]"
        @click="handleRowClick($event, dive.id)"
      >
        <div class="shrink-0" @click.stop>
          <StyledCheckbox
            :model-value="selectedIds.includes(dive.id)"
            @update:model-value="$emit('toggle-row', dive.id)"
          />
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="shrink-0 text-xs tabular-nums text-gray-500 dark:text-gray-400"
              >#{{ dive.number }}</span
            >
            <i
              v-if="dive.highlighted"
              class="fa-solid fa-star shrink-0 text-amber-500 text-xs leading-none"
            ></i>
            <span class="font-medium truncate">{{ dive.customIdentifier || '—' }}</span>
          </div>
          <div class="text-xs text-gray-600 dark:text-gray-300 truncate">
            {{ formatDate(dive.summary.start, dive.site?.zoneId) }} ·
            {{ dive.site?.name || 'Unknown' }}
          </div>
          <div
            v-if="(dive.tags ?? []).length"
            class="mt-0.5 flex flex-wrap gap-1 overflow-hidden max-h-[1.15rem]"
          >
            <TagBadge
              v-for="tag in dive.tags ?? []"
              :key="tag.id"
              :name="tag.name"
              :auto-detected="!!tag.autoDetectRule"
              compact
            />
          </div>
        </div>
        <div class="shrink-0 text-right tabular-nums">
          <div class="text-sm font-medium">{{ dive.summary.maxDepth.toFixed(1) }} m</div>
          <div class="text-xs text-gray-500 dark:text-gray-400">
            {{ formatDurationToTime(dive.summary.bottomTime) }}
          </div>
        </div>
      </li>
      <li v-if="!dives.length && !isLoading" class="px-3 py-4 text-center text-gray-500">
        {{ status || 'No dives found' }}
      </li>
      <li v-if="isLoading && !dives.length" class="px-3 py-4 text-center text-gray-500">Loading...</li>
    </ul>
  </div>
  <div
    class="hidden sm:block overflow-x-auto border rounded-lg"
    :class="refreshingClass"
    :aria-busy="isLoading"
  >
    <!-- table-fixed: column widths come from the header cells, so the Name column takes all the
         leftover space and every other column stays predictably narrow (content truncates). -->
    <table class="w-full min-w-[56rem] table-fixed border-collapse text-sm">
      <thead>
        <tr class="bg-blue-200">
          <th class="border border-gray-400 px-2 py-2 text-left w-10">
            <StyledCheckbox
              :model-value="selectedIds.length === dives.length && dives.length > 0"
              @update:model-value="$emit('toggle-all')"
            />
          </th>
          <th
            v-for="col in columns"
            :key="col.label"
            :class="[
              'border border-gray-400 px-2 py-2',
              col.width,
              numericColumns.includes(col.label) ? 'text-right' : 'text-left',
              col.sortable && !searchQuery.trim() ? 'cursor-pointer hover:bg-blue-300' : '',
              !col.sortable || searchQuery.trim() ? 'cursor-default opacity-60' : '',
            ]"
            @click="col.sortable ? $emit('sort', col.serverCol) : null"
          >
            <div
              class="flex items-center gap-1"
              :class="{ 'justify-end': numericColumns.includes(col.label) }"
            >
              {{ col.label }}
              <span
                v-if="col.sortable && sortColumn === col.serverCol && !searchQuery.trim()"
                class="text-xs"
              >
                {{ sortDirection === 'ASCENDING' ? '▲' : '▼' }}
              </span>
            </div>
          </th>
        </tr>
      </thead>
      <tbody class="bg-white">
        <tr
          v-for="dive in dives"
          :key="dive.id"
          :class="[
            'h-14 cursor-pointer transition-colors border-l-4',
            selectedIds.includes(dive.id)
              ? 'bg-sky-100 hover:bg-sky-200 dark:bg-sky-900 dark:hover:bg-sky-800 border-l-sky-500 dark:border-l-sky-400'
              : dive.user.id !== myUserId
                ? 'bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 border-l-transparent'
                : 'hover:bg-gray-50 dark:hover:bg-gray-800 border-l-transparent',
            dive.id === focusedId ? 'ring-2 ring-inset ring-blue-500 dark:ring-blue-400' : '',
          ]"
          @click="handleRowClick($event, dive.id)"
        >
          <td class="border border-gray-400 px-2 align-middle text-center" @click.stop>
            <StyledCheckbox
              :model-value="selectedIds.includes(dive.id)"
              @update:model-value="$emit('toggle-row', dive.id)"
            />
          </td>
          <!-- Dive number, right-aligned. A filled star shows (and un-highlights on click) only
               for an already-highlighted dive - highlighting a dive is done from its view page. -->
          <td class="border border-gray-400 px-2 align-middle text-right tabular-nums">
            <div class="flex items-center justify-end gap-1.5">
              <button
                v-if="dive.highlighted && dive.user.id === myUserId"
                type="button"
                class="text-amber-500 text-xs leading-none"
                title="Remove highlight"
                @click.stop="$emit('toggle-highlight', dive.id)"
              >
                <i class="fa-solid fa-star"></i>
              </button>
              <i
                v-else-if="dive.highlighted"
                class="fa-solid fa-star text-amber-500 text-xs leading-none"
              ></i>
              {{ dive.number }}
            </div>
          </td>
          <!-- Name (wide) + tags underneath, compact -->
          <td class="border border-gray-400 px-3 align-middle">
            <div class="flex flex-col justify-center gap-0.5 min-w-0">
              <span class="font-medium truncate" :title="dive.customIdentifier || undefined">
                {{ dive.customIdentifier || '—' }}
              </span>
              <div
                v-if="(dive.tags ?? []).length"
                class="flex flex-wrap gap-1 overflow-hidden max-h-[1.15rem]"
              >
                <TagBadge
                  v-for="tag in dive.tags ?? []"
                  :key="tag.id"
                  :name="tag.name"
                  :auto-detected="!!tag.autoDetectRule"
                  compact
                />
              </div>
            </div>
          </td>
          <td
            class="border border-gray-400 px-2 align-middle whitespace-nowrap text-gray-600 dark:text-gray-300"
          >
            {{ formatDate(dive.summary.start, dive.site?.zoneId) }}
          </td>
          <td
            class="border border-gray-400 px-2 align-middle text-right tabular-nums whitespace-nowrap"
          >
            {{ dive.summary.maxDepth.toFixed(1) }} m
          </td>
          <td
            class="border border-gray-400 px-2 align-middle text-right tabular-nums whitespace-nowrap"
          >
            {{ formatDurationToTime(dive.summary.bottomTime) }}
          </td>
          <td class="border border-gray-400 px-2 align-middle">
            <span class="block truncate" :title="dive.site?.name || 'Unknown'">
              {{ dive.site?.name || 'Unknown' }}
            </span>
          </td>
          <td class="border border-gray-400 px-1 align-middle">
            <div class="mx-auto flex max-h-11 max-w-full items-center justify-center overflow-hidden">
              <!-- A manual dive's only profile is a synthetic placeholder - no meaningful preview
                   graph exists for it, so show nothing rather than a triangle. -->
              <span v-if="dive.manualEntry" class="text-xs text-gray-400">Manual</span>
              <DiveSitePreview
                v-else
                :dive="dive"
                @preview-regenerated="handlePreviewRegenerated"
              />
            </div>
          </td>
        </tr>
        <tr v-if="!dives.length && !isLoading">
          <td
            :colspan="columns.length + 1"
            class="border border-gray-400 px-3 py-4 text-center text-gray-500"
          >
            {{ status || 'No dives found' }}
          </td>
        </tr>
        <tr v-if="isLoading && !dives.length">
          <td
            :colspan="columns.length + 1"
            class="border border-gray-400 px-3 py-4 text-center text-gray-500"
          >
            Loading...
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import DiveSitePreview from '@/components/DiveSitePreview.vue'
import StyledCheckbox from '@/components/ui/StyledCheckbox.vue'
import type { DiveWithoutProfiles } from '@/lib/types/dive'
import TagBadge from '@/components/dive/TagBadge.vue'
import type { SortDirection, SortColumn } from '@/lib/types/sort'
import { formatDurationToTime, formatDate } from '@/lib/utils/timeUtils'

const router = useRouter()

// Right-aligned header + cell labels (numbers read better flush-right).
const numericColumns = ['#', 'Depth', 'Time']

// Ctrl/cmd+click (or shift+click) anywhere on the row opens the dive in a new tab instead of
// emitting row-click - no <a> element involved, so the row keeps the app's normal styling (an
// anchor wrapping only part of a cell previously looked out of place and only worked over the
// text itself, not the row's clickable area, which was worse than a plain click handler).
const handleRowClick = (event: MouseEvent, diveId: number) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) {
    window.open(router.resolve({ name: 'DiveView', params: { diveId } }).href, '_blank')
    return
  }
  emit('row-click', diveId)
}

interface ColumnDef {
  key: keyof DiveWithoutProfiles
  label: string
  serverCol: SortColumn | null
  sortable: boolean
  width?: string
}

const props = defineProps<{
  dives: DiveWithoutProfiles[]
  selectedIds: number[]
  myUserId: number | null
  isLoading: boolean
  status: string
  searchQuery: string
  sortColumn: SortColumn
  sortDirection: SortDirection
  columns: ColumnDef[]
  /** Which row (if any) the j/k keyboard shortcuts currently have focused - see DiveListView. */
  focusedId?: number | null
}>()

const emit = defineEmits<{
  'toggle-all': []
  'toggle-row': [diveId: number]
  'toggle-highlight': [diveId: number]
  'row-click': [diveId: number]
  sort: [serverCol: SortColumn | null]
  'preview-regenerated': [dive: DiveWithoutProfiles]
}>()

// A refetch (page, sort, filter) dims the current rows in place until the new ones arrive.
const refreshingClass = computed(() => [
  'transition-opacity',
  props.isLoading && props.dives.length ? 'opacity-60' : '',
])

const sortableColumns = computed(() => props.columns.filter((c) => c.sortable && c.serverCol))

const handlePreviewRegenerated = (dive: DiveWithoutProfiles) => {
  emit('preview-regenerated', dive)
}
</script>

<style scoped></style>
