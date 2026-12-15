<template>
  <section style="background:#EDE6D8">
    <div class="wrap">
      <div class="sec-head">
        <div><Rich as="div" class="kicker" field="kicker" :value="d.kicker" :text-style="d.textStyle" /><Rich as="h2" style="margin-top:12px" field="title" :value="d.title" :text-style="d.textStyle" /></div>
        <p><Rich as="span" field="text" :value="d.text" :text-style="d.textStyle" /></p>
      </div>
      <div v-if="people.length" class="team">
        <div v-for="p in people" :key="p.name" class="person">
          <img v-if="p.photo" :src="p.photo" :alt="p.name">
          <div class="kicker">{{ p.role }}</div>
          <h3>{{ p.name }}</h3>
          <p v-if="p.bio" class="muted">{{ p.bio }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import Rich from '../../components/Rich.vue'
import { computed } from 'vue'
import { useSectionBlock } from '../../utils/sectionBlock'
defineOptions({ inheritAttrs: false })
const props = defineProps({ data: Object, page: Object })
const { d } = useSectionBlock(props)
const people = computed(() => (d.value.people || []).filter(person => person?.name))
</script>
