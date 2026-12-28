import { categories, collection, filterProjects, projects } from './catalog.js'

function element(tag, text = '', className = '') {
  const node = document.createElement(tag)
  node.textContent = text
  node.className = className
  return node
}

function link(text, href, className) {
  const node = element('a', text, className)
  node.href = href
  return node
}

function button(label, action) {
  const node = element('button', label)
  node.type = 'button'
  node.onclick = action
  return node
}

function example(steps, api) {
  const box = element('section', '', 'project-example')
  const output = element('p')
  output.setAttribute('aria-live', 'polite')
  let current = 0
  function move(delta) {
    current = api.cycle(current, delta, steps.length)
    output.textContent = steps[current]
    next.textContent = current === steps.length - 1 ? 'Restart' : 'Next step →'
    label.textContent = `Example · ${current + 1}/${steps.length}`
  }
  const next = button('', () => move(1))
  const label = element('strong')
  box.append(label, output, next)
  move(0)
  return box
}

const github = 'https://github.com/'
function detail(project, api) {
  const box = element('article', '', 'project-detail')
  const title = element('h2', project.name)
  title.tabIndex = -1
  box.append(title, element('small', project.tech), element('p', project.purpose))
  if (project.image) {
    const image = element('img')
    image.src = new URL('./projects/' + project.slug + '.' + project.image.split('.').pop(), import.meta.url).href
    image.alt = project.alt
    const full = link('', image.src)
    full.append(image)
    box.append(full)
  } else if (project.steps) box.append(example(project.steps, api))
  box.append(element('p', project.evidence))
  if (project.demo) box.append(link(project.action, project.demo))
  box.append(link('Source on GitHub ↗', github + project.repo))
  return box
}

function feature(api) {
  const box = element('div', '', 'project-feature')
  const open = link('', '#portfolio/bloodstack')
  open.append(element('strong', collection.name), element('span', collection.purpose), element('b', 'Explore collection →'))
  const preview = element('span', '', 'project-tiles')
  preview.setAttribute('aria-hidden', 'true')
  let count = 3
  const label = element('span')
  const split = button('', () => {
    count = api.cycle(count - 1, 1, 6) + 1
    draw()
  })
  split.append(preview, label)
  function draw() {
    preview.replaceChildren()
    for (const {x,y,w,h} of api.layout(800, 500, count, 4, 8).rects) {
      const tile = element('i')
      Object.assign(tile.style, {left:x/8+'%', top:y/5+'%', width:w/8+'%', height:h/5+'%'})
      preview.append(tile)
    }
    label.textContent = count === 6 ? 'Reset panes' : 'Split pane +'
  }
  draw()
  box.append(open, link('20 projects on bloodstack.dev ↗', 'https://bloodstack.dev/'), split)
  return box
}

function row(project, api) {
  if (project === collection) return feature(api)
  const node = link('', '#portfolio/' + project.slug)
  node.append(element('strong', project.name), element('small', project.labels[0]), element('span', '→'))
  return node
}

export function createExplorer(root, api) {
  root.classList.add('explorer')
  const input = element('input')
  input.type = 'search'
  input.placeholder = 'Search projects…'
  input.setAttribute('aria-label', 'Search projects')
  const filters = element('div', '', 'project-filters')
  const list = element('div', '', 'project-list')
  const status = element('span')
  status.setAttribute('role', 'status')
  const bar = element('div', '', 'project-search')
  bar.append(input, status, element('kbd', '/'))
  const all = '#portfolio'
  const group = '#portfolio/bloodstack'
  let category = categories.Featured
  let slug = ''

  function render() {
    const results = filterProjects(api, input.value, category)
    status.textContent = results.length + (results.length === 1 ? ' match' : ' matches')
    list.replaceChildren(...results.map(project => row(project, api)))
    if (!results.length) list.append(element('p', 'No matching projects.'))
    for (const node of filters.children) {
      node.setAttribute('aria-pressed', categories[node.textContent] === category)
    }
  }
  input.oninput = render
  for (const [name, value] of Object.entries(categories)) {
    filters.append(button(name, () => {
      category = value
      if (value === categories.Bloodstack && !slug) location.hash = group
      else if (slug && value !== categories.Bloodstack) location.hash = all
      else render()
    }))
  }

  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const { key, target } = event
    if (key === 'Escape') {
      if (root.contains(input) && input.value) {
        input.value = ''
        render()
        input.focus()
      } else if (slug) root.querySelector('.project-back').click()
      else return
    } else if (key === 'Enter' && target === input) list.querySelector('a')?.click()
    else if (['ArrowDown', 'ArrowUp'].includes(key) && root.contains(list) && list.querySelector('a')) {
      const links = [...list.querySelectorAll('a[href^="#portfolio/"]')]
      const delta = key === 'ArrowDown' ? 1 : -1
      const index = links.indexOf(target)
      const first = delta > 0 ? 0 : links.length - 1
      links[index < 0 ? first : api.cycle(index, delta, links.length)].focus()
    } else return
    event.preventDefault()
    event.stopPropagation()
  })

  return function show(next = '') {
    const previous = slug
    slug = next
    const project = projects.find(p => p.slug === slug)
    if (project) {
      const nested = (project.mask & categories.Bloodstack) && (category === categories.Bloodstack || !root.contains(list))
      root.replaceChildren(link(nested ? '← Bloodstack' : '← Portfolio', nested ? group : all, 'project-back'), detail(project, api))
      root.querySelector('h2').focus({ preventScroll: true })
      return
    }
    if (slug === collection.slug) {
      category = categories.Bloodstack
      const links = element('div', '', 'project-links')
      links.append(link('All repositories ↗', github + 'orgs/blood-stack/repositories'),
        link('bloodstack.dev ↗', 'https://bloodstack.dev/'), link('Try fluid', '#fluid'))
      root.replaceChildren(link('← Portfolio', all, 'project-back'), element('h2', collection.name), links)
    } else {
      slug = ''
      if (category === categories.Bloodstack) category = categories.Featured
      const heading = element('div', '', 'project-heading')
      heading.append(element('h2', 'Portfolio'), link('Project archive ↗', 'https://kevin-mok.com/projects'))
      root.replaceChildren(heading)
    }
    root.append(filters, bar, list)
    render()
    const last = [...list.querySelectorAll('a')].find(node => node.hash === all + '/' + previous)
    last?.focus()
  }
}
