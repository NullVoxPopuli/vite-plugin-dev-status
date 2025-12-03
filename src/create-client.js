
/**
 * @param {import('./types.ts').Options} options
 */
export function clientScript(options) {
  return `
const queue = {};
let loader;

function clear() {
  if (!loader) return;
  loader.remove();
  loader = null;

  import.meta.hot.send('vpds:loaded');
}
function showLoader() {
  if (document.body.querySelector('#loading-for-development')) return;

  loader = document.createElement('div');
  loader.innerHTML = \`
    <div id="loading-for-development">
			<div class="background"></div>
			<div class="message">
        <div class="status"></div>
        ${options.loadingHTML ? `
        <div class="extra">
          ${options.loadingHTML}
        </div>` : ``}
				<div class="dev-loader"></div>
			</div>
    </div>\`;
  document.body.append(loader);
}

let loading = new Set();
let total = 0;

let removalFrame;
function queueRemoval() {
  ${options.selector ? `
  if (document.querySelector(\`${options.selector}\`)) {
    clear();
    return;
  }
` : ''}

  removalFrame = setTimeout(() => {
    clear();
  }, ${options.selector ? '120_000' : '50'});
}

const update = () => {
  clearTimeout(removalFrame);

  let loaded = total - loading.size;
  let finished = loading.size === 0;

  if (!loader) {
    showLoader();
  }

  document.body.querySelector('#loading-for-development .status').textContent =
    \`Loaded \${loaded} of \${total} modules\`;
};

function checkLoaded() {
  let loaded = total - loading.size;
  let finished = loading.size === 0;

  if (finished) {
    queueRemoval();
  }
}

import.meta.hot.on('loading', (data) => {
  console.log('loading', data);
  total++;
  loading.add(data);
  update();
});

import.meta.hot.on('loaded', (data) => {
  loading.delete(data);
  console.log('loaded', data, loading);
  checkLoaded();
});
`;
}
