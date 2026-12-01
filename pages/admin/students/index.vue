<template>
  <section class="mx-auto max-w-5xl px-4 py-10">
    <AdminGate>
      <NuxtLink to="/admin" class="mb-4 inline-block text-sm text-brand-600 hover:underline">← 返回管理概览</NuxtLink>
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-semibold text-slate-900">学生进度</h1>
          <p class="mt-1 text-sm text-slate-500">各新生的入学任务完成情况。</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button class="btn btn-primary" @click="showImport = !showImport">{{ showImport ? '收起导入' : '批量导入' }}</button>
          <button class="btn" :class="onlyReview ? 'btn-primary' : 'btn-ghost'" @click="onlyReview = !onlyReview">只看待审核</button>
          <select v-model="college" class="field w-44">
            <option value="">全部学院</option>
            <option v-for="c in colleges" :key="c" :value="c">{{ c }}</option>
          </select>
          <button class="btn btn-ghost" @click="onLock">锁定退出</button>
        </div>
      </div>

      <StudentImportPanel v-if="showImport" class="mb-4" @imported="fetchData" @close="showImport = false" />

      <div v-if="loading" class="py-16 text-center text-sm text-slate-400">加载中…</div>
      <div v-else-if="error" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {{ error }}
      </div>
      <div v-else class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-slate-200 text-sm">
            <thead class="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th class="px-4 py-3 font-medium">学号</th>
                <th class="px-4 py-3 font-medium">姓名</th>
                <th class="px-4 py-3 font-medium">学院 / 专业</th>
                <th class="px-4 py-3 font-medium">宿舍</th>
                <th class="px-4 py-3 font-medium">完成度</th>
                <th class="px-4 py-3 font-medium">待审核</th>
                <th class="px-4 py-3 font-medium">逾期</th>
                <th class="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="s in filtered" :key="s.studentNo" class="hover:bg-slate-50">
                <td class="whitespace-nowrap px-4 py-3 font-mono text-slate-700">{{ s.studentNo }}</td>
                <td class="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{{ s.name }}</td>
                <td class="whitespace-nowrap px-4 py-3 text-slate-700">{{ s.college }} · {{ s.major }}</td>
                <td class="whitespace-nowrap px-4 py-3 text-slate-700">{{ s.dormBuilding }} {{ s.dormRoom }}</td>
                <td class="whitespace-nowrap px-4 py-3">
                  <div class="flex items-center gap-2">
                    <div class="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div class="h-full rounded-full bg-brand-600" :style="{ width: s.completionRate + '%' }"></div>
                    </div>
                    <span class="text-xs text-slate-500">{{ s.confirmedTasks }}/{{ s.totalTasks }}</span>
                  </div>
                </td>
                <td class="whitespace-nowrap px-4 py-3">
                  <span
                    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                    :class="s.pendingReviewTasks > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'"
                  >{{ s.pendingReviewTasks }}</span>
                </td>
                <td class="whitespace-nowrap px-4 py-3">
                  <span
                    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                    :class="s.overdueTasks > 0 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'"
                  >{{ s.overdueTasks }}</span>
                </td>
                <td class="whitespace-nowrap px-4 py-3 text-right">
                  <NuxtLink :to="`/admin/students/${s.studentNo}`" class="text-sm text-brand-600 hover:underline">详情</NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="filtered.length === 0" class="px-4 py-16 text-center text-sm text-slate-400">暂无数据</div>
      </div>
    </AdminGate>
  </section>
</template>

<script setup lang="ts">
import type { StudentProgressView } from '#shared/schema'

const route = useRoute()
const { authorized, authHeaders, lock } = useAdminSession()

const students = ref<StudentProgressView[]>([])
const college = ref('')
const showImport = ref(false)
const onlyReview = ref(route.query.review === '1')
const loading = ref(false)
const error = ref<string | null>(null)

const colleges = computed(() => Array.from(new Set(students.value.map((s) => s.college))))
const filtered = computed(() =>
  students.value.filter((s) => {
    if (college.value && s.college !== college.value) return false
    if (onlyReview.value && s.pendingReviewTasks <= 0) return false
    return true
  })
)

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