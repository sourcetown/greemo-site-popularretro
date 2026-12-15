<template>
  <div id="message" class="panel">
    <h3 style="font-size:26px">{{ title }}</h3>
    <p class="form-lede">Pitches, orders, subscriptions, review copies or anything else. We read every message.</p>
    <form class="form" novalidate @submit.prevent="send">
      <div class="row">
        <div><label for="cf-name">Name</label><input id="cf-name" v-model="form.name" name="name" type="text" autocomplete="name" required></div>
        <div><label for="cf-email">Email</label><input id="cf-email" v-model="form.email" name="email" type="email" autocomplete="email" required></div>
      </div>
      <div>
        <label for="cf-subject">What is it about?</label>
        <select id="cf-subject" v-model="form.subject" name="subject">
          <option v-for="o in subjects" :key="o" :value="o">{{ o }}</option>
        </select>
      </div>
      <div><label for="cf-message">Message</label><textarea id="cf-message" v-model="form.message" name="message" required></textarea></div>
      <div class="hp" aria-hidden="true"><label>Leave this empty<input v-model="form._hp" name="_hp" tabindex="-1" autocomplete="off"></label></div>
      <p class="form-note">We use your details only to reply to you. See our <a href="/privacy-policy">privacy policy</a>.</p>
      <div><button class="btn btn-red" type="submit" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending...' : 'Send message' }}</button></div>
      <p v-if="message" class="form-msg" :class="state === 'error' ? 'err' : 'ok'" role="status">{{ message }}</p>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { submitGreemoForm } from '../utils/greemoForm.js'

defineProps({ title: { type: String, default: 'Send us a message' } })
const subjects = ['Writing for us (pitches)', 'Orders and subscriptions', 'Review copies and press', 'Something else']
const blank = () => ({ name: '', email: '', subject: subjects[0], message: '', _hp: '' })
const form = reactive(blank())
const state = ref('idle')
const message = ref('')

async function send() {
  if (!form.name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()) || !form.message.trim()) {
    state.value = 'error'
    message.value = 'Please add your name, a valid email address and a message.'
    return
  }
  state.value = 'sending'
  message.value = ''
  try {
    const result = await submitGreemoForm('contact', { name: form.name.trim(), email: form.email.trim(), subject: form.subject, message: form.message.trim(), page: location.pathname, _hp: form._hp })
    // Greemo stores a submission it could not deliver with status 'failed'; treat that as not sent.
    if (result?.status === 'failed') throw new Error('Not delivered')
    state.value = 'sent'
    message.value = 'Thank you. Your message has been sent and we will get back to you as soon as we can.'
    Object.assign(form, blank())
  } catch {
    state.value = 'error'
    message.value = 'Sorry, your message could not be sent just now. Please try again later, or message us on Facebook.'
  }
}
</script>

<style scoped>
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.form-lede { margin: 8px 0 6px; color: var(--muted); }
.form-note { font-size: 14px; color: var(--muted); }
.form-note a { color: var(--red-deep); }
.form select { width: 100%; font: inherit; padding: 14px 16px; border: 2px solid var(--ink); background: #fff; appearance: auto; }
.form-msg { font-weight: 600; padding: 12px 14px; border: 2px solid var(--ink); }
.form-msg.ok { background: #E6F4E1; }
.form-msg.err { background: #FDE7E5; color: var(--red-deep); }
@media (max-width: 900px) { .panel { padding: 24px; } .form .row { grid-template-columns: 1fr; } }
</style>
