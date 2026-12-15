// Sends a form to Greemo's form service (Settings > Forms in the Greemo editor).
// The recipient is set there per form key, not in the site.
const ENDPOINT = 'https://aesntvtmxpwqmhaekibm.supabase.co/rest/v1/rpc/submit_form'
const PUBLISHABLE_KEY = 'sb_publishable_9zjXdmqUIq7q1hiCtTKvGA_0Z5fKbFP'
export const SITE_SLUG = 'popularretro'

export async function submitGreemoForm(formKey, payload) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: PUBLISHABLE_KEY },
    body: JSON.stringify({ site_slug: SITE_SLUG, form_key: formKey, payload })
  })
  if (!res.ok) {
    let message = ''
    try { message = (await res.json()).message || '' } catch { /* not JSON */ }
    throw new Error(message || `Form service returned ${res.status}`)
  }
  return res.json().catch(() => ({}))
}
