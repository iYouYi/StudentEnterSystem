<template>
  <section class="mx-auto max-w-3xl px-4 py-10">
    <NuxtLink to="/" class="mb-4 inline-block text-sm text-brand-600 hover:underline">← 返回首页</NuxtLink>
    <div class="mb-6">
      <h1 class="text-2xl font-semibold text-slate-900">入学任务清单</h1>
      <p class="mt-1 text-sm text-slate-500">按阶段查看并完成你的入学任务。</p>
    </div>

    <div v-if="!studentNo" class="card text-center">
      <p class="text-sm text-slate-500">请先在首页输入学号进入。</p>
      <NuxtLink to="/" class="btn btn-primary mt-4">去首页</NuxtLink>
    </div>
    <div v-else-if="loading" class="py-16 text-center text-sm text-slate-400">加载中…</div>
    <div v-else-if="error" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </div>
    <template v-else>
      <div v-for="group in groups" :key="group.stage" class="mb-6">
        <h2 class="mb-2 text-sm font-medium text-slate-500">{{ group.label }}</h2>
        <ul class="space-y-2">
          <li v-for="task in group.tasks" :key="task.id">
            <NuxtLink
              :to="`/tasks/${task.id}`"
              class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50"
            >
              <div class="min-w-0">
                <p class="truncate font-medium text-slate-900">{{ task.title }}</p>
                <p class="mt-0.5 text-xs text-slate-500">截止：{{ task.deadline || '不限' }}<span v-if="isTaskOverdue(task.deadline, task.status)" class="ml-1 font-medium text-red-500">已逾期</span></p>
              </div>
              <TaskStatusBadge :status="task.status" />
            </NuxtLink>
          </li>
        </ul>
      </div>
      <p v-if="tasks.length === 0" class="py-16 text-center text-sm text-slate-400">暂无任务</p>
    </template>
  </section>
</template>

<script setup lang="ts">
import { taskStageLabels, type TaskStage } from '#shared/schema'
import { isTaskOverdue } from '#shared/date'

const { studentNo, loadFromStorage } = useStudentSession()
const { tasks, loading, error, load } = useStudentData()

const stageOrder: TaskStage[] = ['pre_arrival', 'arrival_day', 'first_week', 'ongoing']
const groups = computed(() =>
  stageOrder
    .map((stage) => ({
      stage,
      label: taskStageLabels[stage],
      tasks: tasks.value.filter((t) => t.stage === stage)
    }))
    .filter((g) => g.tasks.length > 0)
)

onMounted(async () => {
  loadFromStorage()
  if (!studentNo.value) return
  await load(studentNo.value)
})
</script>