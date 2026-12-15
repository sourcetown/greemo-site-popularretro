<template>
  <section v-if="images.length" class="dark">
    <div class="wrap">
      <div class="sec-head">
        <div><Rich as="div" class="kicker" style="color:var(--yellow)" field="kicker" :value="d.kicker" :text-style="d.textStyle" /><Rich as="h2" style="margin-top:12px" field="title" :value="d.title" :text-style="d.textStyle" /></div>
        <Rich as="p" style="color:#CFC8D8" field="text" :value="d.text" :text-style="d.textStyle" />
      </div>
      <div class="grid grid3">
        <img v-for="src in images" :key="src" :src="src" alt="">
      </div>
    </div>
  </section>
</template>

<script setup>
import Rich from '../../components/Rich.vue'
import { computed } from 'vue'
import { bySlug } from '../../utils/issues.js'
import { useSectionBlock } from '../../utils/sectionBlock'
defineOptions({ inheritAttrs: false })
const props = defineProps({ data: Object, page: Object })
const { d } = useSectionBlock(props)
// The issue for this detail page (/issues/:slug).
const issue = computed(() => props.page?.record || bySlug(props.page?.objectKey) || null)
const images = computed(() => (issue.value?.previews || []).filter(src => typeof src === 'string' && /^(https?:|\/)/.test(src)))
</script>
