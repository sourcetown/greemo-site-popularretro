// Cookie and storage consent for this website.
// Only essential storage (this record) is used by default. Optional categories are
// listed in data/legal.json (consent.categories) and stay off until the visitor allows them.
import { reactive, readonly } from 'vue'
import legal from '../data/legal.json'

const KEY = 'cookie-consent'
const VERSION = 1
const config = legal.consent || {}
const optional = (config.categories || []).map(c => c.key)
export const cookieItems = legal.cookies || []
export const categoryLabels = legal.categoryLabels || { necessary: 'Strictly necessary', functional: 'Functional', marketing: 'Marketing' }
export const ui = legal.ui || {}
export const footer = legal.footer || {}

const state = reactive({ decided: false, open: false, manage: false, choices: { essential: true }, timestamp: null })
optional.forEach(k => { state.choices[k] = false })

const listeners = []
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (saved && saved.version === VERSION) {
      optional.forEach(k => { state.choices[k] = !!saved.choices?.[k] })
      state.timestamp = saved.timestamp
      state.decided = true
    }
  } catch (e) { /* storage unavailable: treat as undecided */ }
  state.open = !state.decided
}
function save(choices) {
  optional.forEach(k => { state.choices[k] = !!choices[k] })
  state.timestamp = new Date().toISOString()
  state.decided = true
  state.open = false
  state.manage = false
  try { localStorage.setItem(KEY, JSON.stringify({ version: VERSION, choices: { ...state.choices }, timestamp: state.timestamp })) } catch (e) { /* ignore */ }
  listeners.forEach(fn => fn({ ...state.choices }))
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('cookie-consent-change', { detail: { ...state.choices } }))
}

let loaded = false
export function useConsent() {
  if (!loaded && typeof window !== 'undefined') {
    load(); loaded = true
    window.cookieConsent = { has: k => !!state.choices[k], open: () => { state.open = true; state.manage = optional.length > 0 } }
    startAnalytics()
  }
  return {
    consent: readonly(state),
    config,
    optional,
    hasConsent: k => !!state.choices[k],
    acceptAll: () => save(Object.fromEntries(optional.map(k => [k, true]))),
    rejectNonEssential: () => save({}),
    saveChoices: choices => save(choices),
    openSettings: () => { state.open = true; state.manage = optional.length > 0 },
    setManage: v => { state.manage = v },
    close: () => { if (state.decided) { state.open = false; state.manage = false } },
    onConsent(k, fn) {
      if (state.choices[k]) return fn()
      listeners.push(c => { if (c[k]) fn() })
    }
  }
}

// GA4 loads only after the visitor allows "analytics", and only if a measurement ID is set in data/legal.json.
function startAnalytics() {
  const id = config.ga4
  if (!id || !/^G-[A-Z0-9]+$/.test(id) || !optional.includes('analytics')) return
  const run = () => {
    if (window.__gaStarted) return
    window.__gaStarted = true
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', id, { anonymize_ip: true })
    const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
    document.head.appendChild(s)
  }
  if (state.choices.analytics) run()
  else listeners.push(c => { if (c.analytics) run() })
}

/** Rewrite third-party iframes in stored HTML so they only load once "media" is allowed. */
export function gateEmbeds(html) {
  if (!html || !optional.includes('media')) return html
  return String(html).replace(/<iframe\b([^>]*?)\ssrc="([^"]+)"([^>]*)>\s*<\/iframe>/gi, (m, a, src, b) => {
    let host = ''
    try { host = new URL(src.replace(/&amp;/g, '&')).hostname.replace(/^www\./, '') } catch (e) { return m }
    const label = /youtube/.test(host) ? 'YouTube' : /amazon/.test(host) ? 'Amazon' : host
    return `<div class="gc-embed" data-src="${src}" data-attrs="${encodeURIComponent(a + b)}"><p>This content is hosted by ${label}, which may set cookies.</p><button type="button" class="gc-embed-btn">Allow embedded media</button></div>`
  })
}

/** Turn gated embeds inside an element into real iframes when media is allowed. */
export function activateEmbeds(root) {
  if (!root) return
  const { hasConsent, saveChoices, consent } = useConsent()
  const swap = () => root.querySelectorAll('.gc-embed').forEach(el => {
    const f = document.createElement('div')
    f.innerHTML = `<iframe ${decodeURIComponent(el.dataset.attrs || '')} src="${el.dataset.src}"></iframe>`
    el.replaceWith(f.firstChild)
  })
  root.querySelectorAll('.gc-embed-btn').forEach(btn => btn.addEventListener('click', () => saveChoices({ ...consent.choices, media: true })))
  if (hasConsent('media')) swap()
  else window.addEventListener('cookie-consent-change', e => { if (e.detail.media) swap() })
}
