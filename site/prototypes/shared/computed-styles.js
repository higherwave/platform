// Values a prototype works out while it runs (which item is selected, where a node was dragged, how far a panel has slid) cannot be fixed classes. An element
// carries them in data-css, and this writes them into one stylesheet, so no element ever has a style attribute. One rule per element, rewritten when its value changes.
(function () {
  var sheet = document.createElement('style')
  document.head.appendChild(sheet)
  var rules = new WeakMap(), count = 0
  function apply(el) {
    if (!el.hasAttribute('data-css')) return
    var known = rules.get(el)
    if (!known) {
      var id = 'c' + ++count
      // Three attribute selectors, so a computed value wins over a fixed class (two) wherever its sheet sits, as it did when it was inline.
      var index = sheet.sheet.insertRule('[data-d="' + id + '"][data-d][data-css]{}', sheet.sheet.cssRules.length)
      known = { id: id, rule: sheet.sheet.cssRules[index] }
      rules.set(el, known)
    }
    // The page's runtime redraws elements and drops attributes it did not write, so the marker is put back.
    if (el.getAttribute('data-d') !== known.id) el.setAttribute('data-d', known.id)
    known.rule.style.cssText = el.getAttribute('data-css') || ''
  }
  function scan(node) {
    if (node.nodeType !== 1) return
    apply(node)
    node.querySelectorAll('[data-css]').forEach(apply)
  }
  new MutationObserver(function (changes) {
    changes.forEach(function (c) {
      if (c.type === 'attributes') apply(c.target)
      else c.addedNodes.forEach(scan)
    })
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-css', 'data-d'] })
})()
