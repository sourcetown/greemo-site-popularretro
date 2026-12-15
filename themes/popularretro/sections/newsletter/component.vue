<template>
  <div v-if="s.action" id="news" class="news">
    <div class="wrap">
      <div class="box">
        <Rich as="div" class="kicker" :field="(d.source || 'newsletter') + '.kicker'" :value="s.kicker" :text-style="d.textStyle" />
        <Rich as="h2" style="margin:12px 0 18px" :field="(d.source || 'newsletter') + '.title'" :value="s.title" :text-style="d.textStyle" />
        <Rich as="p" class="muted" :field="(d.source || 'newsletter') + '.text'" :value="s.text" :text-style="d.textStyle" />
        <form v-if="s.action" class="signup" :action="s.action" method="post">
          <input type="email" name="EMAIL" required placeholder="Email address" aria-label="Email address">
          <button class="btn btn-red" type="submit">{{ d.signMeUp || 'Sign me up' }}</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import Rich from '../../components/Rich.vue'
import { useSectionSource } from '../../utils/sectionBlock'
defineOptions({ inheritAttrs: false })
const props = defineProps({ data: Object, page: Object })
const { d, s } = useSectionSource(props, 'newsletter')
</script>
