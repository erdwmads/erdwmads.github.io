// Supply a single responsive still before WebGL has produced its first frame.
// Swap the picture atomically, so a slow decode cannot carry another subject over.
export function preview(picture, name) {
  if (!picture || picture.dataset.scenePoster === 'done') return;
  if (!name) { picture.hidden = true; return; }
  picture.hidden = false;
  const src = '/assets/img/posters/' + name;
  if (!picture.firstElementChild?.media.includes('scripting') &&
      picture.lastElementChild?.getAttribute('src') === src + '-1600.webp') return;
  const phone = picture.querySelector('source:last-of-type').cloneNode(false);
  const wide = document.createElement('img');
  const previous = picture.querySelector('img');
  for (const {name, value} of previous.attributes) {
    if (name !== 'src') wide.setAttribute(name, value);
  }
  phone.srcset = src + '-640.webp';
  // Removing sources first would make Edge fetch the old desktop fallback.
  previous.removeAttribute('src');
  previous.remove();
  picture.replaceChildren(phone, wide);
  wide.src = src + '-1600.webp';
}
