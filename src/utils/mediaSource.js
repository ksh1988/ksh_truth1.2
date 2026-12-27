const HIDDEN_MEDIA_PREFIX = 'hidden-'
const LOCAL_IMAGE_MODULES = import.meta.globEager('/src/images/*')
const LOCAL_IMAGE_URLS = Object.fromEntries(Object.entries(LOCAL_IMAGE_MODULES).map(([path, module]) => [
  path.split('/').pop(),
  module.default,
]))

/**
 * Checks whether a media source is marked as hidden in site_data.json.
 * @param {string} src - Raw media source from site_data.json.
 * @returns {boolean} True when the source should not be rendered, previewed, or downloaded.
 */
export const isHiddenMediaSrc = (src) => String(src || '').trim().startsWith(HIDDEN_MEDIA_PREFIX)

/**
 * Checks whether a media source is already an external or browser-native URL.
 * @param {string} src - Raw media source from site_data.json.
 * @returns {boolean} True when the source should be used without local path rewriting.
 */
const isExternalSource = (src) => /^(https?:)?\/\//i.test(src) || /^(data|blob):/i.test(src)

/**
 * Normalizes slash direction so JSON can use Windows or URL style paths.
 * @param {string} src - Raw media source from site_data.json.
 * @returns {string} Source path with forward slashes.
 */
const normalizeSlashes = (src) => String(src || '').trim().replace(/\\/g, '/')

/**
 * Resolves an image stored in src/images through Vite's generated asset URL.
 * @param {string} src - Normalized local image path or filename from site_data.json.
 * @returns {string} Bundled image URL, or an empty string when no matching file exists.
 */
const bundledImageUrl = (src) => {
  const filename = src.split('/').pop()
  return LOCAL_IMAGE_URLS[filename] || ''
}

/**
 * Prefixes a public asset path with the Vite base path.
 * @param {string} path - Public asset path beginning with a slash.
 * @returns {string} Runtime URL that works with the current Vite base setting.
 */
const withBasePath = (path) => {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  return base + path
}

/**
 * Converts JSON media values into browser-loadable URLs.
 * @param {string} rawSrc - Raw image or video source from site_data.json.
 * @returns {string} External URL unchanged, or a public asset URL for local files.
 */
export const resolveMediaSrc = (rawSrc) => {
  const src = normalizeSlashes(rawSrc)
  if (isHiddenMediaSrc(src)) return ''
  if (!src || isExternalSource(src)) return src

  const localImageUrl = bundledImageUrl(src)
  if (localImageUrl) return localImageUrl

  const withoutDot = src.replace(/^\.\//, '')
  const publicPath = withoutDot
    .replace(/^public\//, '')
    .replace(/^src\/images\//, 'images/')
    .replace(/^@images\//, 'images/')

  if (publicPath.startsWith('/images/')) return withBasePath(publicPath)
  if (publicPath.startsWith('images/')) return withBasePath('/' + publicPath)
  if (publicPath.startsWith('/')) return withBasePath(publicPath)
  return withBasePath('/images/' + publicPath)
}

/**
 * Resolves a list of JSON media values while removing hidden or empty entries.
 * @param {Array<string>} rawSources - Raw image or video sources from site_data.json.
 * @returns {Array<string>} Browser-loadable sources that should be visible.
 */
export const visibleMediaSources = (rawSources = []) => rawSources.map(resolveMediaSrc).filter(Boolean)

/**
 * Maps an original CDN image to its mirrored WebP, preserving encoded paths.
 * @param {string} src - Resolved original media URL.
 * @returns {string} Thumbnail URL or the unchanged source for other media.
 */
export const thumbnailSrc = (src) => {
  const prefix = 'https://img.kshtruth.com/'
  if (!src.startsWith(prefix) || src.startsWith(prefix + 'thumbnails/')) return src
  const url = new URL(src)
  if (!/\.(jpe?g|png)$/i.test(url.pathname)) return src
  url.pathname = '/thumbnails' + url.pathname + '.webp'
  return url.href
}
