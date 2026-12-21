import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import TagSelector from '@/components/dive/TagSelector.vue'
import type { TagDefinition } from '@/lib/types/dive'

const { getWithToken, postWithToken } = vi.hoisted(() => ({
  getWithToken: vi.fn(),
  postWithToken: vi.fn(),
}))
vi.mock('@/composables/useApi', () => ({ useApi: () => ({ getWithToken, postWithToken }) }))

const TAGS: TagDefinition[] = [
  { id: 1, name: 'Deep wreck', diveCount: 9 },
  { id: 2, name: 'Night', diveCount: 5 },
  { id: 3, name: 'Wreck', diveCount: 1 },
]

const mountSelector = (modelValue: TagDefinition[] = []) =>
  mount(TagSelector, { props: { modelValue }, attachTo: document.body })

const suggestions = (w: ReturnType<typeof mountSelector>) =>
  w.findAll('.cursor-pointer').map((el) => el.text())

async function type(w: ReturnType<typeof mountSelector>, text: string) {
  await w.find('input').trigger('focus')
  await w.find('input').setValue(text)
}

describe('TagSelector', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    getWithToken.mockReset().mockResolvedValue({ data: TAGS })
    postWithToken.mockReset()
  })
  afterEach(() => vi.useRealTimers())

  it('suggests loaded tags with the first keystroke, without another request', async () => {
    const w = mountSelector()
    await flushPromises()
    await type(w, 'w')

    // No timer advanced: starting with the query first, then by use.
    expect(suggestions(w)).toEqual(['Wreck', 'Deep wreck', '+ Create "w"'])
    expect(getWithToken).toHaveBeenCalledExactlyOnceWith('/v1/tags')
    w.unmount()
  })

  it('leaves out selected tags and offers them again once removed', async () => {
    const w = mountSelector([TAGS[2]!])
    await flushPromises()
    await type(w, 'wreck')
    expect(suggestions(w)).toEqual(['Deep wreck'])

    await w.setProps({ modelValue: [] })
    await type(w, 'wrec')
    expect(suggestions(w)).toEqual(['Wreck', 'Deep wreck', '+ Create "wrec"'])
    w.unmount()
  })

  it('suggests a tag that was just created', async () => {
    postWithToken.mockResolvedValue({ data: { id: 4, name: 'Ice' } })
    const w = mountSelector()
    await flushPromises()
    await type(w, 'Ice')
    await w.find('input').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(w.emitted('update:modelValue')).toEqual([[[{ id: 4, name: 'Ice' }]]])

    await type(w, 'ic')
    expect(suggestions(w)).toEqual(['Ice', '+ Create "ic"'])
    w.unmount()
  })

  it('asks the server when the tags could not be loaded', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    getWithToken.mockRejectedValueOnce(new Error('nope')).mockResolvedValue({ data: [TAGS[1]] })
    const w = mountSelector()
    await flushPromises()
    await type(w, 'nig')
    await vi.advanceTimersByTimeAsync(300)

    expect(getWithToken).toHaveBeenLastCalledWith('/v1/tags?query=nig')
    expect(suggestions(w)).toEqual(['Night', '+ Create "nig"'])
    w.unmount()
  })
})
