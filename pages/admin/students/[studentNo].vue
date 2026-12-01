<template>
  <section class="mx-auto max-w-3xl px-4 py-10">
    <AdminGate>
      <div class="mb-6 flex items-center justify-between gap-3">
        <NuxtLink to="/admin/students" class="text-sm text-brand-600 hover:underline">← 返回学生进度</NuxtLink>
        <button class="btn btn-ghost" @click="onLock">锁定退出</button>
      </div>

      <div v-if="loading" class="py-16 text-center text-sm text-slate-400">加载中…</div>
      <div v-else-if="error" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {{ error }}
      </div>
      <template v-else-if="student">
        <div class="card">
          <div class="flex items-center gap-3">
            <div class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-semibold text-white">
              {{ student.name.slice(0, 1) }}
            </div>
            <div>
              <p class="text-lg font-semibold text-slate-900">{{ student.name }}</p>
              <p class="text-sm text-slate-500">{{ student.college }} · {{ student.major }}</p>
            </div>
          </div>
          <dl class="mt-5 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div class="flex justify-between border-b border-slate-100 pb-2"><dt class="text-slate-500">学号</dt><dd class="font-medium text-slate-900">{{ student.studentNo }}</dd></div>
            <div class="flex justify-between border-b border-slate-100 pb-2"><dt class="text-slate-500">辅导员</dt><dd class="font-medium text-slate-900">{{ student.counselor }}</dd></div>
            <div class="flex justify-between border-b border-slate-100 pb-2"><dt class="text-slate-500">宿舍</dt><dd class="font-medium text-slate-900">{{ student.dormBuilding }} {{ student.dormRoom }}</dd></div>
            <div class="flex justify-between border-b border-slate-100 pb-2"><dt class="text-slate-500">手机号</dt><dd class="font-medium text-slate-900">{{ student.phone }}</dd></div>
          </dl>
        </div>

        <div class="card mt-4">
          <h2 class="text-base font-semibold text-slate-900">任务状态</h2>
          <p v-if="actionError" class="mt-2 text-sm text-red-600">{{ actionError }}</p>
          <ul class="mt-3 divide-y divide-slate-100">
            <li v-for="task in tasks" :key="task.id" class="flex items-center justify-between gap-3 py-3">
              <div class="min-w-0">
                <p class="truncate font-medium text-slate-900">{{ task.title }}</p>
                <p class="text-xs text-slate-500">{{ taskStageLabels[task.stage] }} · 截止 {{ task.deadline || '不限' }}<span v-if="isTaskOverdue(task.deadline, task.status)" class="ml-1 font-medium text-red-500">已逾期</span></p>
              </div>
              <div class="flex shrink-0 items-center gap-2">
                <TaskStatusBadge :status="task.status" />
                <button
                  v-if="task.requiresReview && task.status === 'submitted'"
                  class="btn btn-primary px-3 py-1.5 text-xs"
                  :disabled="actingId === task.studentTaskId"
                  @click="onConfirm(task)"
                >
                  {{ actingId === task.studentTaskId ? '确认中…' : '确认' }}
                </button>
              </div>
            </li>
          </ul>
        </div>
      </template>
    </AdminGate>
  </section>
</template>

<script setup lang="ts">
import { taskStageLabels, type StudentRecord, type StudentTaskView } from '#shared/schema'
import { isTaskOverdue } from '#shared/date'

const route = useRoute()
const studentNo = String(route.params.studentNo)
const { authorized, authHeaders, lock } = useAdminSession()

const student = ref<StudentRecord | null>(null)
const tasks = ref<StudentTaskView[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const actionError = ref<string | null>(null)
const actingId = ref<number | null>(null)

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const res = await $fetch<{
      ok: boolean
      data: { student: StudentRecord; tasks: StudentTaskView[] }
      message?: string
    }>(`/api/admin/students/${encodeURIComponent(studentNo)}`, { headers: authHeaders() })
    if (res.ok) {
      student.value = res.data.student
      tasks.value = res.data.tasks
    } else {
      error.value = res.message || '加载失败'
    }
  } catch (e: any) {
    error.value = e?.data?.message || '加载失败'
  } finally {
    loading.value = false
  }
}

watch(authorized, (v) => { if (v) fetchData() }, { immediate: true })

async function onConfirm(task: StudentTaskView) {
  if (task.studentTaskId == null) return
  actingId.value = task.studentTaskId
  actionError.value = null
  try {
    await $fetch(`/api/student-tasks/${task.studentTaskId}`, {
      method: 'PATCH',
      body: { action: 'confirm' }
    })
    await fetchData()
  } catch (e: any) {
    actionError.value = e?.data?.message || '确认失败，请稍后重试'
  } finally {
    actingId.value = null
  }
}

function onLock() {
  lock()
}
</script>