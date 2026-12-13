/* texui.js — 首页「按口感挑」：用 window.TEXTURE 渲染标签和菜品条 */
(() => {
  const chips = document.getElementById('texChips');
  const strip = document.getElementById('texStrip');
  const T = window.TEXTURE;
  const DISHES = window.DISHES || (window.DISHES = window.DISHES || []);
  if (!chips || !strip || !T) return;

  const byKey = {};
  DISHES.forEach(d => { byKey[d.key] = d; });

  const nameOf = (d) => {
    const lang = document.documentElement.lang || 'en';
    return (d.names && (d.names[lang] || d.names.en)) || d.en || d.key;
  };
  const imgOf = (d) => (d.img || '').replace(/^\/+/, '');

  function render(tag) {
    strip.innerHTML = '';
    const list = Object.keys(T.dishes).filter(k => T.dishes[k].includes(tag));
    list.forEach(k => {
      const d = byKey[k];
      if (!d) return;
      const a = document.createElement('a');
      a.className = 'tex-item';
      a.href = 'guide.html#dishes';
      const im = document.createElement('img');
      im.loading = 'lazy';
      im.alt = '';
      im.src = imgOf(d);
      const sp = document.createElement('span');
      sp.textContent = nameOf(d);
      a.append(im, sp);
      strip.appendChild(a);
    });
  }

  Object.keys(T.labels).forEach((tag, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tex-chip' + (i === 0 ? ' on' : '');
    b.textContent = T.labels[tag];
    b.addEventListener('click', () => {
      chips.querySelectorAll('.tex-chip').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      render(tag);
    });
    chips.appendChild(b);
  });

  render(Object.keys(T.labels)[0]);
})();
