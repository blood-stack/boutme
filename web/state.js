const encoder = new TextEncoder()
const views = ['about', 'portfolio', 'bitty', 'contact']
const fields = ['fluid', 'transparency', 'shadows', 'rounded', 'dim']

export async function loadState(bytes) {
  if (!bytes) {
    const response = await fetch(new URL('./boutme.wasm', import.meta.url))
    if (!response.ok) throw Error(`Cannot load desktop state (HTTP ${response.status})`)
    bytes = await response.arrayBuffer()
  }
  const {instance: {exports: state}} = await WebAssembly.instantiate(bytes)
  state.__wasm_call_ctors()

  // Synchronous calls borrow one scratch buffer for input strings or rectangle output.
  let base = 0, capacity = 0
  function reserve(size) {
    if (size <= capacity) return
    const next = state.blood_alloc(size, 16) >>> 0
    if (!next) throw Error('Cannot allocate desktop state buffer')
    if (base) state.blood_free(base, capacity)
    base = next
    capacity = size
  }
  function strings(...values) {
    const encoded = values.map(value => encoder.encode(value))
    reserve(encoded.reduce((size, data) => size + data.length, 1))
    const target = new Uint8Array(state.memory.buffer, base, capacity)
    let offset = 0
    return encoded.flatMap(data => {
      const ptr = base + offset
      target.set(data, offset)
      offset += data.length
      return [ptr, data.length]
    })
  }

  return {
    navigate: (tile, key) => state.navigate(tile, ...strings(key)),
    view: name => views[state.viewIndex(...strings(name))],
    cycle: state.cycle,
    matches(text, query, mask, category) {
      // Blood 0.0.25 handles ASCII case. Fold Unicode before UTF-8 encoding.
      return Boolean(state.matches(...strings(text.toLowerCase(), query.toLowerCase()), mask, category))
    },
    layout(width, height, count, cellWidth, cellHeight) {
      if (!Number.isInteger(count) || count < 0 || count > 12) throw RangeError('Expected 0–12 tabs')
      reserve(12 * 16)
      const stackedFrom = state.layout(width, height, count, cellWidth, cellHeight, base, count * 4)
      const data = new Uint32Array(state.memory.buffer, base, count * 4)
      const rects = Array.from({length: count}, (_, i) => {
        const [x, y, w, h] = data.subarray(i * 4, i * 4 + 4)
        return {x, y, w, h}
      })
      return {rects, stackedFrom}
    },
    settings(raw) {
      return Object.fromEntries(fields.map((key, i) => {
        const value = raw?.[key]
        const valid = i < 2 ? Number.isInteger(value) && Math.abs(value) <= 2147483647 : typeof value === 'boolean'
        const result = state.setting(i, valid ? Number(value) : -1)
        return [key, i < 2 ? result : Boolean(result)]
      }))
    },
    metrics(frames, elapsedMs) {
      return {fps: state.fps(frames, elapsedMs), frameMs: state.frameMs(frames, elapsedMs)}
    }
  }
}
