<template>
  <div class="gc-root" :style="{ '--gc-accent': ui.accent || '#ffffff', '--gc-accent-ink': ui.accentInk || '#14161a' }">
    <div v-if="consent.open" class="gc-cookie" role="dialog" aria-modal="false" aria-labelledby="gc-cookie-title" aria-describedby="gc-cookie-desc" @keydown.esc="close">
      <div class="gc-box">
        <div class="gc-head">
          <span class="gc-badge"><CookieIcon /></span>
          <div class="gc-text">
            <h2 id="gc-cookie-title">{{ consent.manage ? 'Cookie settings' : 'Cookies' }}</h2>
            <p id="gc-cookie-desc">
              <template v-if="consent.manage">Choose what you allow. You can change this at any time with the cookie button in the corner of the page.</template>
              <template v-else-if="optional.length">{{ config.bannerText }}</template>
              <template v-else>We don't use analytics or advertising cookies. We only store your cookie choice on this device.</template>
              <a href="/cookie-policy">Cookie policy</a> · <a href="/privacy-policy">Privacy policy</a>
            </p>
          </div>
        </div>
        <div class="gc-cats">
          <details v-for="cat in cats" :key="cat.id" class="gc-cat">
            <summary>
              <span class="gc-cat-name">{{ cat.label }}</span>
              <span class="gc-cat-count">{{ cat.items.length }} {{ cat.items.length === 1 ? 'item' : 'items' }}</span>
              <span v-if="cat.always" class="gc-cat-state">Always on</span>
              <label v-else-if="consent.manage" class="gc-switch" @click.stop><input v-model="draft[cat.key]" type="checkbox" :aria-label="`Allow ${cat.label}`"> Allow</label>
              <span v-else class="gc-cat-state">{{ consent.choices[cat.key] ? 'Allowed' : 'Off' }}</span>
            </summary>
            <p v-if="cat.description" class="gc-cat-desc">{{ cat.description }}</p>
            <ul class="gc-items">
              <li v-for="i in cat.items" :key="i.name"><strong>{{ i.name }}</strong> <span class="gc-meta">{{ i.provider }} · {{ i.type }} · {{ i.duration }}</span><br>{{ i.purpose }}</li>
            </ul>
          </details>
        </div>
        <div class="gc-actions">
          <template v-if="consent.manage">
            <button type="button" class="gc-btn gc-primary" @click="saveChoices(draft)">Save choices</button>
            <button type="button" class="gc-btn" @click="acceptAll">Accept all</button>
            <button type="button" class="gc-btn gc-ghost" @click="rejectNonEssential">Reject non-essential</button>
          </template>
          <template v-else-if="optional.length">
            <button type="button" class="gc-btn gc-primary" @click="acceptAll">Accept all</button>
            <button type="button" class="gc-btn" @click="rejectNonEssential">Reject non-essential</button>
            <button type="button" class="gc-btn gc-ghost" @click="setManage(true)">Manage</button>
          </template>
          <button v-else type="button" class="gc-btn gc-primary" @click="rejectNonEssential">OK</button>
          <button v-if="consent.decided" type="button" class="gc-btn gc-ghost" @click="close">Close</button>
        </div>
      </div>
    </div>
    <button v-else type="button" class="gc-fab" aria-label="Cookie settings" title="Cookie settings" @click="openSettings"><CookieIcon /></button>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import CookieIcon from './CookieIcon.vue'
import { useConsent, cookieItems, categoryLabels, ui } from '../utils/consent'
const { consent, config, optional, acceptAll, rejectNonEssential, saveChoices, setManage, close, openSettings } = useConsent()
const draft = reactive({})
watch(() => [consent.manage, consent.open], () => { optional.forEach(k => { draft[k] = !!consent.choices[k] }) }, { immediate: true })
const cats = computed(() => {
  const out = [{ id: 'necessary', label: categoryLabels.necessary, always: true, items: cookieItems.filter(i => i.category === 'necessary') }]
  for (const c of config.categories || []) out.push({ id: c.key, key: c.key, label: c.label, description: c.description, items: cookieItems.filter(i => i.category === (c.category || c.key)) })
  return out.filter(c => c.items.length)
})
</script>

<style>
@media (max-width:640px){html body{padding-bottom:72px}}
main table{max-width:100%}
.prose table,.rich-sec table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.45;margin:14px 0 22px;display:block;overflow-x:auto}
.prose th,.prose td{border:1px solid rgba(127,127,127,.35);padding:8px 10px;text-align:left;vertical-align:top}
.prose th{background:rgba(127,127,127,.12)}
.gc-cookie{position:fixed;left:0;right:0;bottom:0;z-index:9999;padding:16px;pointer-events:none}
.gc-box{pointer-events:auto;max-width:1080px;max-height:calc(100vh - 32px);overflow:auto;margin:0 auto;background:#14161a;color:#f4f4f2;border:1px solid rgba(255,255,255,.16);border-top:4px solid var(--gc-accent);border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.35);padding:18px 22px;display:flex;flex-direction:column;gap:12px;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}
.gc-head{display:flex;gap:14px;align-items:flex-start}
.gc-badge{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:var(--gc-accent);color:var(--gc-accent-ink)}
.gc-text{flex:1 1 auto;min-width:0}
.gc-cookie h2{font:700 17px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0 0 4px;color:#fff;letter-spacing:0;text-transform:none}
.gc-cookie p{margin:0;color:#d9d9d6;font-size:14.5px}
.gc-cookie a{color:#fff;text-decoration:underline;text-underline-offset:2px}
.gc-cats{display:flex;flex-direction:column;gap:6px}
.gc-cat{border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:8px 12px;background:rgba(255,255,255,.03)}
.gc-cat summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font-weight:600;color:#fff;list-style-position:inside}
.gc-cat-count{font-weight:400;color:#bdbdb8;font-size:13px}
.gc-cat-state{margin-left:auto;font-size:13px;font-weight:600;color:#d9d9d6}
.gc-switch{margin-left:auto;font-size:13px;display:inline-flex;gap:6px;align-items:center;cursor:pointer}
.gc-switch input{accent-color:var(--gc-accent);width:18px;height:18px}
.gc-cat-desc{margin:8px 0 0 !important;font-size:13.5px !important}
.gc-items{list-style:none;margin:8px 0 2px;padding:0;display:flex;flex-direction:column;gap:8px;font-size:13.5px;color:#d9d9d6}
.gc-items strong{color:#fff;word-break:break-word}
.gc-meta{color:#a9a9a4;font-size:12.5px}
.gc-actions{display:flex;flex-wrap:wrap;gap:10px}
.gc-btn{font:600 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:11px 16px;border-radius:6px;border:1px solid #fff;background:#fff;color:#14161a;cursor:pointer;text-transform:none;letter-spacing:0}
.gc-btn.gc-primary{background:var(--gc-accent);border-color:var(--gc-accent);color:var(--gc-accent-ink)}
.gc-btn.gc-ghost{background:transparent;color:#fff}
.gc-btn:focus-visible,.gc-fab:focus-visible,.gc-cat summary:focus-visible{outline:2px solid #8ab4ff;outline-offset:2px}
.gc-fab{position:fixed;left:16px;bottom:16px;z-index:9998;width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:var(--gc-accent);color:var(--gc-accent-ink);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.3);padding:0}
.gc-fab:hover{transform:scale(1.06)}
.gc-icon{display:block}
.gc-embed{border:1px solid rgba(127,127,127,.4);border-radius:8px;padding:22px;margin:18px 0;text-align:center;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.gc-embed p{margin:0 0 12px}
.gc-embed-btn{font:600 14px/1 system-ui,sans-serif;padding:10px 14px;border-radius:6px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer}
.gc-legal-links{display:inline-flex;flex-wrap:wrap;gap:4px 14px;align-items:center}
.gc-legal-links a,.gc-legal-links button{color:inherit;font:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.gc-copy{display:inline}
.prose-section table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.45;margin:14px 0 22px;display:block;overflow-x:auto}
.prose-section th,.prose-section td{border:1px solid rgba(127,127,127,.35);padding:8px 10px;text-align:left;vertical-align:top}
.prose-section th{font-weight:700;background:rgba(127,127,127,.12)}
.prose-section td:first-child{word-break:break-word;min-width:120px}
@media (max-width:640px){.gc-box{padding:14px}.gc-actions{width:100%}.gc-btn{flex:1 1 auto}.gc-fab{left:12px;bottom:12px}}
</style>
