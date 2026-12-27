(() => {
  const root = document.getElementById('live-log')
  if (!root) return
  const find = selector => root.querySelector(selector)
  const cards = [...root.querySelectorAll('.ll-card')]
  const selected = new Map()
  const heading = find('.ll-heading strong')
  const allLabel = heading.textContent
  const search = find('.disc-search')
  const normalize = text => text.normalize('NFKC').toLowerCase().trim()
  const query = () => normalize(search?.value || '')
  search?.addEventListener('input', update)

  function update() {
    let count = 0
    for (const card of cards) {
      card.hidden = [...selected].some(([key, value]) => !card.dataset[key].split('|').includes(value)) ||
        (query() && !normalize(card.textContent).includes(query()))
      if (!card.hidden) count++
    }
    heading.textContent = selected.size || query() ? '筛选结果' : allLabel
    find('.ll-heading span').textContent = count + ' ' + root.dataset.unit
    find('.ll-empty').hidden = count > 0
    for (const button of root.querySelectorAll('.ll-group button')) {
      button.setAttribute('aria-pressed', selected.get(button.parentElement.dataset.key) === button.textContent)
    }
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (event.target.matches('dialog')) {
      const box = event.target.getBoundingClientRect()
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) event.target.close()
    }
    if (!button) return
    const key = button.parentElement.dataset.key
    if (key) {
      if (selected.get(key) === button.textContent) selected.delete(key)
      else selected.set(key, button.textContent)
      update()
    } else if (button.matches('.disc-tabs button')) {
      const modal = button.closest('dialog')
      for (const tab of modal.querySelectorAll('.disc-tabs button')) {
        tab.setAttribute('aria-pressed', tab === button)
        document.getElementById(tab.getAttribute('aria-controls')).hidden = tab !== button
      }
      modal.scrollTop = 0
    } else if (button.matches('.ll-reset')) {
      if (search) search.value = ''
      selected.clear()
      update()
    } else if (button.matches('.ll-expand')) {
      const options = find('#ll-options')
      options.hidden = !options.hidden
      button.setAttribute('aria-expanded', !options.hidden)
      button.querySelector('small').textContent = options.hidden ? '展开' : '收起'
    } else if (button.matches('.ll-open')) {
      const modal = document.getElementById(button.getAttribute('aria-controls'))
      if (search) {
        const pages = [...modal.querySelectorAll('.disc-tracks')]
        const match = pages.findIndex(page => normalize(page.textContent).includes(query()))
        modal.querySelectorAll('.disc-tabs button')[Math.max(0, match)].click()
      }
      modal.showModal()
      modal.scrollTop = 0
    } else if (button.matches('.ll-close')) {
      button.closest('dialog').close()
    }
  })
})()
