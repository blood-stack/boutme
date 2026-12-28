const examples = [
  ['whoami', 'kevin\napplied AI engineer\nToronto, Canada'],
  ['ls ~/blood', 'banger/  beam/   bitty/\nbond/    boutme/ bps/'],
  ['blood test', 'layout     9 passed\nstate      6 passed\nfailed     0'],
  ['git branch', '* main\n  feature/desktop'],
  ['cat stack.txt', 'Blood 0.0.25\nWebAssembly\nWebGL2']
]

export function setupBitty(api) {
  const bitty = document.getElementById('bitty')
  const tabs = document.getElementById('sessions')
  const panes = document.getElementById('panes')
  const add = document.getElementById('add-pane')
  const close = document.getElementById('close-pane')
  let active = 0, next = 1

  function layout() {
    if (!panes.clientWidth) return
    const font = getComputedStyle(panes)
    const count = tabs.children.length
    const {rects, stackedFrom} = api.layout(panes.clientWidth, panes.clientHeight, count,
      Math.ceil(parseFloat(font.fontSize) * .6), Math.ceil(parseFloat(font.lineHeight)))
    const top = Math.max(active, stackedFrom)
    rects.forEach(({x,y,w,h}, i) => {
      const pane = panes.children[i]
      pane.hidden = i >= stackedFrom && i !== top
      Object.assign(pane.style, { left:x+'px', top:y+'px', width:(w-3)+'px', height:(h-3)+'px' })
    })
    document.getElementById('stack-count').textContent = stackedFrom < count
      ? (count-stackedFrom) + ' stacked' : count + (count === 1 ? ' terminal' : ' terminals')
  }

  function focus(index, move = true) {
    active = index
    for (const group of [tabs, panes]) {
      Array.from(group.children).forEach((item,i) => item.ariaPressed = String(i === index))
    }
    layout()
    if (move) tabs.children[index].focus()
  }
  function open(move) {
    if (add.disabled) return
    const id = next++
    const tab = document.createElement('button')
    tab.textContent = id + ' · fish'
    const pane = document.createElement('button')
    pane.tabIndex = -1
    pane.setAttribute('aria-label', 'Focus terminal ' + id)
    const [command, result] = examples[(id-1) % examples.length]
    const prompt = document.createElement('b')
    prompt.textContent = '❯ '
    const output = document.createElement('span')
    output.append(prompt, command + '\n' + result + '\n\n', prompt.cloneNode(true), '▌')
    pane.append(output)
    tab.onclick = pane.onclick = () => focus([...tabs.children].indexOf(tab))
    tabs.append(tab)
    panes.append(pane)
    add.disabled = tabs.children.length === 12
    close.disabled = false
    focus(tabs.children.length - 1, move)
  }
  add.onclick = () => open(true)
  close.onclick = () => {
    tabs.children[active].remove()
    panes.children[active].remove()
    close.disabled = tabs.children.length === 1
    add.disabled = false
    focus(Math.min(active, tabs.children.length - 1))
  }
  document.addEventListener('keydown', e => {
    if (bitty.hidden || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return
    if (e.altKey && ['w','q','p','n'].includes(e.key)) {
      e.preventDefault()
      if (e.key === 'w') add.click()
      else if (e.key === 'q') close.click()
      else focus(api.cycle(active, e.key === 'n' ? 1 : -1, tabs.children.length))
    } else if (tabs.contains(e.target) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      focus(api.cycle(active, e.key === 'ArrowRight' ? 1 : -1, tabs.children.length))
    }
  })
  new ResizeObserver(layout).observe(panes)
  for (let i = 0; i < 3; ++i) open(false)
  focus(0, false)
}
