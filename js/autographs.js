(() => {
  const root = document.querySelector('#autographs')
  if (!root) return
  const input = root.querySelector('input')
  const cards = [...root.querySelectorAll('.ag-stack')]
  const tabs = root.querySelectorAll('[data-cat]')
  const normalize = s => s.normalize('NFKC').trim().toLowerCase()
  let category = ''
  function filter() {
    const query = normalize(input.value)
    for (const card of cards) {
      card.hidden = (category && category !== card.dataset.kind) || !normalize(card.dataset.name).includes(query)
    }
    root.querySelector('.ag-none').hidden = cards.some(card => !card.hidden)
  }
  input.addEventListener('input', filter)
  for (const tab of tabs) tab.onclick = () => {
    category = tab.dataset.cat
    for (const other of tabs) other.setAttribute('aria-pressed', other === tab)
    filter()
  }

  for (const card of cards) {
    const modal = document.getElementById(card.getAttribute('aria-controls'))
    const view = modal.querySelector('.ag-view')
    const pages = [...view.querySelectorAll('a')]
    const counter = modal.querySelector('.ag-pager span')
    let index = 0
    function show(step) {
      index = (index + step + pages.length) % pages.length
      pages.forEach((page, i) => { page.hidden = i !== index })
      counter.textContent = (index + 1) + ' / ' + pages.length
      const img = pages[index].querySelector('img')
      if (img.hasAttribute('src')) return
      img.src = img.dataset.preview
      const original = new Image()
      original.referrerPolicy = 'no-referrer'
      original.onload = () => { img.src = original.src }
      original.src = pages[index].href
    }
    card.onclick = () => {
      show(-index)
      modal.showModal()
      modal.scrollTop = 0
    }
    modal.querySelector('.ag-close').onclick = () => modal.close()
    modal.onclick = e => {
      if (e.target !== modal) return
      const rect = modal.getBoundingClientRect()
      if (e.clientX < rect.left || e.clientX > rect.right ||
          e.clientY < rect.top || e.clientY > rect.bottom) modal.close()
    }
    if (pages.length < 2) continue
    for (const button of modal.querySelectorAll('[data-step]')) {
      button.onclick = () => show(Number(button.dataset.step))
    }
    modal.onkeydown = e => {
      if (e.key === 'ArrowLeft') show(-1)
      if (e.key === 'ArrowRight') show(1)
    }
    let start
    view.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null }
    view.ontouchend = e => {
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.clientX
      const dy = e.changedTouches[0].clientY - start.clientY
      if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) {
        if (e.cancelable) e.preventDefault()
        show(dx > 0 ? -1 : 1)
      }
      start = null
    }
  }
})()
