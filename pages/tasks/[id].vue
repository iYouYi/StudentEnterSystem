<template>
  <section class="mx-auto max-w-2xl px-4 py-10">
    <NuxtLink to="/tasks" class="text-sm text-brand-600 hover:underline">← 返回任务清单</NuxtLink>

    <div v-if="!studentNo" class="card mt-4 text-center">
      <p class="text-sm text-slate-500">请先在首页输入学号进入。</p>
      <NuxtLink to="/" class="btn btn-primary mt-4">去首页</NuxtLink>
    </div>
    <div v-else-if="loading" class="py-16 text-center text-sm text-slate-400">加载中…</div>
    <div v-else-if="error" class="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </div>
    <div v-else-if="!task" class="card mt-4 text-center">
      <p class="text-sm text-slate-500">任务不存在或已下线。</p>
      <NuxtLink to="/tasks" class="btn btn-ghost mt-4">返回清单</NuxtLink>
    </div>

    <div v-else class="card mt-4">
      <div class="flex items-center justify-between gap-3">
        <span class="badge">{{ taskStageLabels[task.stage] }}</span>
        <TaskStatusBadge :status="task.status" />
      </div>
      <h1 class="mt-3 text-xl font-semibold text-slate-900">{{ task.title }}</h1>
      <p class="mt-2 text-sm leading-6 text-slate-600">{{ task.description }}</p>

      <dl class="mt-5 space-y-2 text-sm">
        <div class="flex justify-between">
          <dt class="text-slate-500">截止时间</dt>
          <dd :class="isTaskOverdue(task.deadline, task.status) ? 'font-medium text-red-600' : 'text-slate-800'">{{ task.deadline || '不限' }}<span v-if="isTaskOverdue(task.deadline, task.status)" class="ml-1">（已逾期）</span></dd>
        </div>
        <div class="flex justify-between">
          <dt class="text-slate-500">是否需审核</dt>
          <dd class="text-slate-800">{{ task.requiresReview ? '需要（提交后由辅导员确认）' : '不需要' }}</dd>
        </div>
        <div v-if="task.completedAt" class="flex justify-between">
          <dt class="text-slate-500">完成时间</dt>
          <dd class="text-slate-800">{{ formatTime(task.completedAt) }}</dd>
        </div>
      </dl>

      <div v-if="task.link" class="mt-4">
        <NuxtLink :to="task.link" class="text-sm text-brand-600 hover:underline">查看相关引导 →</NuxtLink>
      </div>

      <p v-if="actionError" class="mt-4 text-sm text-red-600">{{ actionError }}</p>
      <p v-if="actionMessage" class="mt-4 text-sm text-green-600">{{ actionMessage }}</p>

      <div class="mt-6">
        <button
          v-if="task.status === 'pending'"
          class="btn btn-primary"
          :disabled="acting"
          @click="onComplete"
        >
          {{ acting ? '提交中…' : '标记完成' }}
        </button>
        <p v-else-if="task.status === 'submitted'" class="text-sm text-amber-600">
          已提交，等待辅导员审核确认。
        </p>
        <p v-else class="text-sm text-green-600">该任务已完成。</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { taskStageLabels } from '#shared/schema'
import { isTaskOverdue } from '#shared/date'

const route = useRoute()
const taskId = Number(route.params.id)

const { studentNo, loadFromStorage } = useStudentSession()
const { tasks, loading, error, load, complete } = useStudentData()

const acting = ref(false)
const actionError = ref<string | null>(null)
const actionMessage = ref<string | null>(null)

const task = computed(() => tasks.value.find((t) => t.id === taskId) ?? null)

onMounted(async () => {
  loadFromStorage()
  if (studentNo.value) await load(studentNo.value)
})

async function onComplete() {
  if (!task.value || task.value.studentTaskId == null) {
    actionError.value = '无法提交：缺少任务记录'
    return
  }
  acting.value = true
  actionError.value = null
  actionMessage.value = null
  try {
    const res = await complete(task.value.studentTaskId)
    if (res.ok) {
      actionMessage.value =
        task.value.status === 'confirmed' ? '已完成！' : '已提交，等待辅导员审核确认。'
    } else {
      actionError.value = res.message || '操作失败'
    }
  } catch (err: any) {
    actionError.value = err?.data?.message || '操作失败，请稍后重试'
  } finally {
    acting.value = false
  }
}

function formatTime(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString('zh-CN', { hour12: false })
}
</script>