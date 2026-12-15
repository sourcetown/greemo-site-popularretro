<template>
  <span class="gc-copy">© {{ year }} {{ footer.line }}<template v-if="footer.extra"> {{ footer.extra }}</template></span>
  <LegalLinks />
</template>

<script setup>
import LegalLinks from './LegalLinks.vue'
import { footer } from '../utils/consent'
const year = new Date().getFullYear()
</script>
