<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
    :class="cls"
  >
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { studentTaskStatusLabels, type StudentTaskStatus } from '#shared/schema'

const props = defineProps<{ status: StudentTaskStatus }>()

const label = computed(() => studentTaskStatusLabels[props.status])
const cls = computed(() =>
  props.status === 'confirmed'
    ? 'bg-green-100 text-green-700'
    : props.status === 'submitted'
      ? 'bg-amber-100 text-amber-700'
      : 'bg-slate-100 text-slate-600'
)
</script>