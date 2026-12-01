<template>
  <section class="mx-auto max-w-5xl px-4 py-10">
    <AdminGate>
      <div class="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold text-slate-900">管理端概览</h1>
          <p class="mt-1 text-sm text-slate-500">新生报到与入学任务整体进度。</p>
        </div>
        <button class="btn btn-ghost" @click="onLock">锁定退出</button>
      </div>

      <div v-if="loading" class="py-16 text-center text-sm text-slate-400">加载中…</div>
      <div v-else-if="error" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {{ error }}
      </div>
      <template v-else>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NuxtLink to="/admin/students" class="card block transition hover:border-brand-300 hover:shadow-md">
            <p class="text-sm text-slate-500">学生总数</p>
            <p class="mt-2 text-3xl font-bold text-slate-900">{{ stats.students }}</p>
            <p class="mt-1 text-xs text-brand-600">点击查看学生进度 →</p>
          </NuxtLink>
          <NuxtLink
            to="/admin/students?review=1"
            class="card block transition hover:border-brand-300 hover:shadow-md"
          >
            <p class="text-sm text-slate-500">待审核</p>
            <p class="mt-2 text-3xl font-bold text-amber-600">{{ stats.pendingReview }}</p>
            <p class="mt-1 text-xs text-brand-600">点击查看待审核任务 →</p>
          </NuxtLink>
          <div class="card">
            <p class="text-sm text-slate-500">整体完成率</p>
            <p class="mt-2 text-3xl font-bold text-brand-600">{{ stats.rate }}%</p>
          </div>
          <div class="card">
            <p class="text-sm text-slate-500">逾期任务</p>
            <p class="mt-2 text-3xl font-bold text-red-600">{{ stats.overdue }}</p>
            <p class="mt-1 text-xs text-slate-400">已过截止日且未完成</p>
          </div>
        </div>

        <div class="mt-6 flex flex-wrap gap-3">
          <NuxtLink to="/admin/tasks" class="btn btn-ghost">任务管理</NuxtLink>
        </div>
      </template>
    </AdminGate>
  </section>
</template>

<script setup lang="ts">
import type { StudentProgressView } from '#shared/schema'

const { authorized, authHeaders, lock } = useAdminSession()

const students = ref<StudentProgressView[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const stats = computed(() => {
  const n = students.value.length
  const confirmed = students.value.reduce((a, s) => a + s.confirmedTasks, 0)
  const pendingReview = students.value.reduce((a, s) => a + s.pendingReviewTasks, 0)
  const overdue = students.value.reduce((a, s) => a + (s.overdueTasks || 0), 0)
  const total = students.value.reduce((a, s) => a + s.totalTasks, 0)
  return { students: n, confirmed, pendingReview, overdue, rate: total ? Math.round((confirmed / total) * 100) : 0 }
})

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const res = await $fetch<{ ok: boolean; data: StudentProgressView[]; message?: string }>(
      '/api/admin/students',
      { headers: authHeaders() }
    )
    if (res.ok) students.value = res.data
    else error.value = res.message || '加载失败'
  } catch (e: any) {
    error.value = e?.data?.message || '加载失败'
  } finally {
    loading.value = false
  }
}

watch(authorized, (v) => { if (v) fetchData() }, { immediate: true })

function onLock() {
  lock()
  students.value = []
}
</script>