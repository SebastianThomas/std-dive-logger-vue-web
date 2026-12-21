import { describe, it, expect } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, onMounted, provide, ref } from 'vue'
import { InjectionKeys, LMarker } from '@vue-leaflet/vue-leaflet'
import { Map as LeafletMap, type LatLngTuple, type Layer } from 'leaflet'
import MarkerClusterGroup from '@/components/map/MarkerClusterGroup.vue'

const NEAR_A: LatLngTuple = [46.0, 8.0]
const NEAR_B: LatLngTuple = [46.001, 8.001]
const FAR: LatLngTuple = [20, 60]

/** Stands in for `<l-map>`, which loads image files Node can't import. */
const TestMap = defineComponent({
  setup(_, { slots }) {
    const el = ref<HTMLElement>()
    let map: LeafletMap | undefined
    const layers: Layer[] = []
    provide(InjectionKeys.UseGlobalLeafletInjection, true)
    provide(InjectionKeys.AddLayerInjection, ({ leafletObject }: { leafletObject: Layer }) => {
      if (map) map.addLayer(leafletObject)
      else layers.push(leafletObject)
    })
    provide(InjectionKeys.RemoveLayerInjection, ({ leafletObject }: { leafletObject: Layer }) => {
      map?.removeLayer(leafletObject)
    })
    onMounted(() => {
      map = new LeafletMap(el.value!, { center: [46, 8], zoom: 5, maxZoom: 16, layers })
    })
    return () => [h('div', { ref: el }), slots.default?.()]
  },
})

const ClusteredMap = defineComponent({
  props: { positions: { type: Array as () => LatLngTuple[], required: true } },
  setup: (props) => () =>
    h(TestMap, () =>
      props.positions.length
        ? h(
            MarkerClusterGroup,
            { options: { animate: false, removeOutsideVisibleBounds: false } },
            () => props.positions.map((latLng) => h(LMarker, { key: String(latLng), latLng })),
          )
        : [],
    ),
})

async function mountMap(positions: LatLngTuple[]) {
  const wrapper = mount(ClusteredMap, { props: { positions }, attachTo: document.body })
  await flushPromises()
  return wrapper
}

const shown = (w: Awaited<ReturnType<typeof mountMap>>) => ({
  clusters: w.findAll('.marker-cluster').map((c) => c.text()),
  icons: w.findAll('.leaflet-marker-pane .leaflet-marker-icon').length,
})

describe('MarkerClusterGroup', () => {
  it('clusters markers that are close together and leaves the others alone', async () => {
    const w = await mountMap([NEAR_A, NEAR_B, FAR])
    expect(shown(w)).toEqual({ clusters: ['2'], icons: 2 })
    w.unmount()
  })

  it('follows markers that are added and removed later', async () => {
    const w = await mountMap([NEAR_A, FAR])
    expect(shown(w)).toEqual({ clusters: [], icons: 2 })

    await w.setProps({ positions: [NEAR_A, NEAR_B, FAR] })
    await flushPromises()
    expect(shown(w)).toEqual({ clusters: ['2'], icons: 2 })

    await w.setProps({ positions: [NEAR_B] })
    await flushPromises()
    expect(shown(w)).toEqual({ clusters: [], icons: 1 })
    w.unmount()
  })

  it('takes its markers off the map when it goes away', async () => {
    const w = await mountMap([NEAR_A, NEAR_B])
    await w.setProps({ positions: [] })
    await flushPromises()
    expect(shown(w)).toEqual({ clusters: [], icons: 0 })
    w.unmount()
  })
})
