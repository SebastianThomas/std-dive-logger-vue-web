<template>
  <div style="display: none"><slot /></div>
</template>

<script setup lang="ts">
import { inject, markRaw, onBeforeUnmount, onMounted, provide, type InjectionKey } from 'vue'
import type { FeatureGroup, Layer } from 'leaflet'
import { InjectionKeys } from '@vue-leaflet/vue-leaflet'
import { MarkerClusterGroup, type MarkerClusterGroupOptions } from 'leaflet.markercluster'

/**
 * leaflet.markercluster for vue-leaflet: put `<l-marker>`s in the slot. Needs an `<l-map>` with
 * `use-global-leaflet`, so markers and clusters share one Leaflet. Options are read once.
 */
const props = defineProps<{ options?: MarkerClusterGroupOptions }>()

// vue-leaflet exports these keys without their value type.
type LayerHook = InjectionKey<(layer: { leafletObject: Layer }) => void>
const addLayerKey = InjectionKeys.AddLayerInjection as LayerHook
const removeLayerKey = InjectionKeys.RemoveLayerInjection as LayerHook
const addToMap = inject(addLayerKey)
const removeFromMap = inject(removeLayerKey)

// The bundled types are for Leaflet 2.0; on 1.9 the group is a plain FeatureGroup to TypeScript.
const group = markRaw(new MarkerClusterGroup(props.options) as unknown as FeatureGroup)
provide(addLayerKey, (layer) => void group.addLayer(layer.leafletObject))
provide(removeLayerKey, (layer) => void group.removeLayer(layer.leafletObject))

// Children mount first, so the initial markers are clustered in one go here.
onMounted(() => addToMap?.({ leafletObject: group }))
onBeforeUnmount(() => removeFromMap?.({ leafletObject: group }))
</script>
