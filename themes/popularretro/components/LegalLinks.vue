<template>
  <span class="gc-legal-links">
    <a href="/privacy-policy">Privacy policy</a>
    <a href="/cookie-policy">Cookie policy</a>
    <a href="/terms">Terms of use</a>
    <button type="button" @click="openSettings">Cookie settings</button>
  </span>
</template>

<script setup>
import { useConsent } from '../utils/consent'
const { openSettings } = useConsent()
</script>
