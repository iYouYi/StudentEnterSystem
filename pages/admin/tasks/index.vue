<template>
  <section class="mx-auto max-w-4xl px-4 py-10">
    <AdminGate>
      <NuxtLink to="/admin" class="mb-4 inline-block text-sm text-brand-600 hover:underline">← 返回管理概览</NuxtLink>
      <div class="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-semibold text-slate-900">任务管理</h1>
          <p class="mt-1 text-sm text-slate-500">查看、新增、编辑与删除入学任务。</p>
        </div>
        <button class="btn btn-ghost" @click="onLock">锁定退出</button>
      </div>

      <div class="card">
        <h2 class="text-base font-semibold text-slate-900">{{ editingId ? '编辑任务' : '新增任务' }}</h2>
        <form class="mt-4 grid gap-3 sm:grid-cols-2" @submit.prevent="onSubmit">
          <div class="sm:col-span-2">
            <label class="mb-1 block text-sm text-slate-700">标题</label>
            <input v-model="form.title" class="field" placeholder="任务标题" />
            <p v-if="fieldErrors.title" class="mt-1 text-xs text-red-600">{{ fieldErrors.title[0] }}</p>
          </div>
          <div class="sm:col-span-2">
            <label class="mb-1 block text-sm text-slate-700">说明</label>
            <input v-model="form.description" class="field" placeholder="任务说明" />
            <p v-if="fieldErrors.description" class="mt-1 text-xs text-red-600">{{ fieldErrors.description[0] }}</p>
          </div>
          <div>
            <label class="mb-1 block text-sm text-slate-700">阶段</label>
            <select v-model="form.stage" class="field">
              <option v-for="opt in stageOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-sm text-slate-700">截止日期（可选）</label>
            <input v-model="form.deadline" type="date" class="field" />
          </div>
          <div>
            <label class="mb-1 block text-sm text-slate-700">排序（可选）</label>
            <input v-model.number="form.sortOrder" type="number" class="field" placeholder="0" />
          </div>
          <div class="flex items-end">
            <label class="flex items-center gap-2 text-sm text-slate-700">
              <input v-model="form.requiresReview" type="checkbox" class="h-4 w-4 rounded border-slate-300" />
              需要审核
            </label>
          </div>
          <p v-if="submitError" class="text-sm text-red-600 sm:col-span-2">{{ submitError }}</p>
          <div class="flex items-center gap-3 sm:col-span-2">
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              {{ submitting ? '提交中…' : editingId ? '保存修改' : '新增任务' }}
            </button>
            <button v-if="editingId" type="button" class="btn btn-ghost" @click="cancelEdit">取消编辑</button>
            <span v-if="successMessage" class="text-sm text-green-600">{{ successMessage }}</span>
          </div>
        </form>
      </div>

      <div class="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div v-if="loading" class="px-4 py-12 text-center text-sm text-slate-400">加载中…</div>
        <div v-else-if="error" class="px-4 py-6 text-sm text-red-600">{{ error }}</div>
        <table v-else class="min-w-full divide-y divide-slate-200 text-sm">
          <thead class="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th class="px-4 py-3 font-medium">#</th>
              <th class="px-4 py-3 font-medium">标题</th>
              <th class="px-4 py-3 font-medium">阶段</th>
              <th class="px-4 py-3 font-medium">截止</th>
              <th class="px-4 py-3 font-medium">需审核</th>
              <th class="px-4 py-3 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="t in tasks" :key="t.id" class="hover:bg-slate-50" :class="{ 'bg-brand-50/40': editingId === t.id }">
              <td class="px-4 py-3 text-slate-400">{{ t.sortOrder }}</td>
              <td class="px-4 py-3 font-medium text-slate-900">{{ t.title }}</td>
              <td class="px-4 py-3 text-slate-700">{{ taskStageLabels[t.stage] }}</td>
              <td class="px-4 py-3 text-slate-500">{{ t.deadline || '不限' }}</td>
              <td class="px-4 py-3">
                <span :class="t.requiresReview ? 'text-amber-600' : 'text-slate-400'">{{ t.requiresReview ? '是' : '否' }}</span>
              </td>
              <td class="px-4 py-3 text-right">
                <button type="button" class="mr-2 text-sm text-brand-600 hover:underline" @click="startEdit(t)">编辑</button>
                <button type="button" class="text-sm text-red-600 hover:underline" :disabled="deletingId === t.id" @click="onDelete(t)">
                  {{ deletingId === t.id ? '删除中…' : '删除' }}
                </button>
              </td>
            </tr>
            <tr v-if="tasks.length === 0">
              <td colspan="6" class="px-4 py-10 text-center text-sm text-slate-400">暂无任务</td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminGate>
  </section>
</template>

<script setup lang="ts">
import { taskStageLabels, type TaskStage, type TaskRecord } from '#shared/schema'

const { authorized, authHeaders, lock } = useAdminSession()

const tasks = ref<TaskRecord[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const stageOptions: Array<{ value: TaskStage; label: string }> = [
  { value: 'pre_arrival', label: taskStageLabels.pre_arrival },
  { value: 'arrival_day', label: taskStageLabels.arrival_day },
  { value: 'first_week', label: taskStageLabels.first_week },
  { value: 'ongoing', label: taskStageLabels.ongoing }
]

const form = reactive({
  title: '',
  description: '',
  stage: 'pre_arrival' as TaskStage,
  deadline: '',
  sortOrder: 0,
  requiresReview: false
})

const editingId = ref<number | null>(null)
const deletingId = ref<number | null>(null)
const submitting = ref(false)
const submitError = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const fieldErrors = ref<Record<string, string[]>>({})

async function fetchTasks() {
  loading.value = true
  error.value = null
  try {
    const res = await $fetch<{ ok: boolean; data: TaskRecord[]; message?: string }>(
      '/api/admin/tasks',
      { headers: authHeaders() }
    )
    if (res.ok) tasks.value = res.data
    else error.value = res.message || '加载失败'
  } catch (e: any) {
    error.value = e?.data?.message || '加载失败'
  } finally {
    loading.value = false
  }
}

watch(authorized, (v) => { if (v) fetchTasks() }, { immediate: true })

function resetForm() {
  form.title = ''
  form.description = ''
  form.stage = 'pre_arrival'
  form.deadline = ''
  form.sortOrder = 0
  form.requiresReview = false
  editingId.value = null
  submitError.value = null
  successMessage.value = null
  fieldErrors.value = {}
}

function startEdit(t: TaskRecord) {
  editingId.value = t.id
  form.title = t.title
  form.description = t.description
  form.stage = t.stage
  form.deadline = t.deadline || ''
  form.sortOrder = t.sortOrder
  form.requiresReview = t.requiresReview
  submitError.value = null
  successMessage.value = null
  fieldErrors.value = {}
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelEdit() {
  resetForm()
}

async function onSubmit() {
  submitting.value = true
  submitError.value = null
  successMessage.value = null
  fieldErrors.value = {}

  const isEdit = editingId.value !== null
  const url = isEdit ? `/api/admin/tasks/${editingId.value}` : '/api/admin/tasks'
  const method = isEdit ? 'PATCH' : 'POST'
  const body = {
    title: form.title,
    description: form.description,
    stage: form.stage,
    deadline: form.deadline || null,
    requiresReview: form.requiresReview,
    sortOrder: Number(form.sortOrder) || 0
  }

  try {
    const res = await $fetch<{ ok: boolean; message?: string; errors?: Record<string, string[]> }>(url, {
      method: method as 'PATCH' | 'POST',
      headers: authHeaders(),
      body
    })
    if (res.ok) {
      const msg = isEdit ? '保存成功' : '新增成功'
      resetForm()
      successMessage.value = msg
      await fetchTasks()
    } else {
      submitError.value = res.message || (isEdit ? '保存失败' : '新增失败')
      if (res.errors) fieldErrors.value = res.errors
    }
  } catch (e: any) {
    submitError.value = e?.data?.message || (isEdit ? '保存失败' : '新增失败')
    if (e?.data?.errors) fieldErrors.value = e.data.errors
  } finally {
    submitting.value = false
  }
}

async function onDelete(t: TaskRecord) {
  if (!import.meta.client) return
  const confirmed = window.confirm(`确定删除任务「${t.title}」吗？该任务在学生端的完成记录也会一并删除，且不可恢复。`)
  if (!confirmed) return

  deletingId.value = t.id
  error.value = null
  try {
    await $fetch(`/api/admin/tasks/${t.id}`, { method: 'DELETE', headers: authHeaders() })
    if (editingId.value === t.id) resetForm()
    await fetchTasks()
  } catch (e: any) {
    error.value = e?.data?.message || '删除失败，请稍后重试'
  } finally {
    deletingId.value = null
  }
}

function onLock() {
  lock()
  tasks.value = []
  resetForm()
}
</script>