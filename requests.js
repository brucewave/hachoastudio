// Prototype only: input and image previews stay in this page's memory.
// No request is uploaded, submitted or persisted.
const dialog = document.querySelector('#request-dialog');
const form = document.querySelector('#request-form');
const review = document.querySelector('#request-review');
const fileInput = document.querySelector('#request-images');
const imageList = document.querySelector('#request-image-list');
const error = document.querySelector('#request-error');
const nameInput = document.querySelector('#request-name');
const linkInput = document.querySelector('#request-link');
const noteInput = document.querySelector('#request-note');
let images = [];
let opener;
let nextImageId = 0;

function showError(message) {
  error.textContent = message;
  error.hidden = !message;
}

function renderImages() {
  imageList.replaceChildren();
  for (const image of images) {
    const item = document.createElement('div');
    item.className = 'request-image-item';
    const preview = document.createElement('img');
    preview.src = image.url;
    preview.alt = image.file.name;
    const label = document.createElement('span');
    label.textContent = image.file.name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Bỏ ảnh ${image.file.name}`);
    remove.addEventListener('click', () => {
      URL.revokeObjectURL(image.url);
      images = images.filter(selected => selected.id !== image.id);
      renderImages();
      showError('');
      fileInput.focus();
    });
    item.append(preview, label, remove);
    imageList.append(item);
  }
}

function addImages(files) {
  const messages = [];
  for (const file of files) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      messages.push('Bạn chọn ảnh JPG, PNG hoặc WebP nhé.');
      continue;
    }
    if (file.size > 5 * 1024 * 1024) {
      messages.push('Mỗi ảnh cần nhỏ hơn hoặc bằng 5 MB.');
      continue;
    }
    if (images.some(image => image.file.name === file.name && image.file.size === file.size && image.file.lastModified === file.lastModified)) continue;
    if (images.length >= 3) {
      messages.push('Bạn chọn được tối đa 3 ảnh cho một yêu cầu.');
      break;
    }
    images.push({ id: nextImageId++, file, url: URL.createObjectURL(file) });
  }
  fileInput.value = '';
  renderImages();
  showError([...new Set(messages)].join(' '));
}

document.querySelectorAll('[data-request-open]').forEach(button => {
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', 'request-dialog');
  button.addEventListener('click', () => {
    opener = button;
    showError('');
    review.hidden = true;
    form.hidden = false;
    dialog.showModal();
    dialog.scrollTop = 0;
    // Keep the introduction visible on mobile rather than immediately opening the keyboard.
    dialog.querySelector('[data-close]').focus({ preventScroll: true });
  });
});

dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
fileInput.addEventListener('change', () => addImages([...fileInput.files]));
const dropzone = document.querySelector('#request-dropzone');
dropzone.addEventListener('dragover', event => { event.preventDefault(); dropzone.classList.add('dragging'); });
dropzone.addEventListener('dragleave', event => { if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove('dragging'); });
dropzone.addEventListener('drop', event => { event.preventDefault(); dropzone.classList.remove('dragging'); addImages([...event.dataTransfer.files]); });

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const link = linkInput.value.trim();
  const note = noteInput.value.trim();
  if (!name && !link && !images.length) {
    showError('Bạn thêm tên phim, link hoặc ít nhất một ảnh để xem trước nhé.');
    nameInput.focus();
    return;
  }
  if (link) {
    try { if (!['https:', 'http:'].includes(new URL(link).protocol)) throw new Error('Invalid protocol'); }
    catch { showError('Link phim cần bắt đầu bằng https:// hoặc http://.'); linkInput.focus(); return; }
  }
  showError('');
  review.querySelector('dl').hidden = !(name || link || note);
  for (const [key, value] of [['name', name], ['link', link], ['note', note]]) {
    document.querySelector(`#review-${key}-row`).hidden = !value;
    const element = document.querySelector(`#review-${key}`);
    element.textContent = value;
    if (key === 'link') { if (value) element.href = value; else element.removeAttribute('href'); }
  }
  const previewImages = document.querySelector('#request-review-images');
  previewImages.replaceChildren();
  for (const image of images) {
    const preview = document.createElement('img');
    preview.src = image.url;
    preview.alt = image.file.name;
    previewImages.append(preview);
  }
  form.hidden = true;
  review.hidden = false;
  dialog.scrollTop = 0;
  document.querySelector('#request-review-title').focus({ preventScroll: true });
});
document.querySelector('#request-edit').addEventListener('click', () => {
  form.hidden = false;
  review.hidden = true;
  dialog.scrollTop = 0;
  nameInput.focus({ preventScroll: true });
});
