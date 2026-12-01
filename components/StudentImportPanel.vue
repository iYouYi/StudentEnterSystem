<template>
  <div class="card">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-base font-semibold text-slate-900">批量导入学生</h2>
        <p class="mt-1 text-sm text-slate-500">粘贴 CSV 文本，或选择 .csv 文件（Excel 可另存为 CSV）。</p>
      </div>
      <button type="button" class="btn btn-ghost" @click="emit('close')">收起</button>
    </div>

    <div class="mt-4 space-y-3">
      <div class="rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-500">
        列顺序：学号, 姓名, 学院, 专业, 手机号, 宿舍楼, 房间号, 辅导员。<br />
        带表头会自动按列名识别；手机号、宿舍、辅导员可留空。
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class="btn btn-ghost" @click="downloadTemplate">下载 CSV 模板</button>
        <button type="button" class="btn btn-ghost" @click="fillExample">填入示例</button>
      </div>

      <input
        ref="fileInput"
        type="file"
        accept=".csv,text/csv"
        class="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:text-white hover:file:bg-brand-700"
        @change="onFileChange"
      />

      <textarea
        v-model="text"
        rows="8"
        class="field w-full font-mono text-xs"
        placeholder="学号,姓名,学院,专业,手机号,宿舍楼,房间号,辅导员&#10;20261006,赵一,计算机学院,软件工程,13800001006,紫荆公寓1号楼,102,王老师"
      ></textarea>

      <p v-if="parseError" class="text-xs text-red-600">{{ parseError }}</p>
      <p v-else-if="rows.length" class="text-xs text-slate-500">已解析 {{ rows.length }} 行，等待导入</p>

      <div class="flex items-center gap-3">
        <button type="button" class="btn btn-primary" :disabled="submitting || rows.length === 0" @click="onSubmit">
          {{ submitting ? '导入中…' : '开始导入' }}
        </button>
        <button type="button" class="btn btn-ghost" :disabled="!text" @click="reset">清空</button>
      </div>

      <div
        v-if="result"
        class="rounded-lg border px-4 py-3 text-sm"
        :class="result.errors.length || result.message ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-green-200 bg-green-50 text-green-700'"
      >
        <p v-if="result.message">{{ result.message }}</p>
        <p v-else>
          新增 {{ result.inserted }} 人，更新 {{ result.updated }} 人<span v-if="result.errors.length">，失败 {{ result.errors.length }} 行</span>。
        </p>
        <ul v-if="result.errors.length" class="mt-2 list-disc space-y-1 pl-5 text-xs">
          <li v-for="e in result.errors" :key="e.row">第 {{ e.row }} 行（{{ e.studentNo || '无学号' }}）：{{ e.message }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { buildStudentImportTemplateCsv, parseStudentCsv, studentImportTemplateFileName } from '#shared/csv'
import type { StudentCsvRow } from '#shared/csv'
import type { StudentImportResult } from '#shared/schema'

const emit = defineEmits<{ (e: 'imported'): void; (e: 'close'): void }>()
const { authHeaders } = useAdminSession()

const text = ref('')
const parseError = ref<string | null>(null)
const rows = ref<StudentCsvRow[]>([])
const submitting = ref(false)
const result = ref<StudentImportResult | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

watch(text, () => {
  result.value = null
  if (!text.value.trim()) {
    rows.value = []
    parseError.value = null
    return
  }
  const parsed = parseStudentCsv(text.value)
  parseError.value = parsed.error ?? null
  rows.value = parsed.rows
})

function downloadTemplate() {
  const csv = '\uFEFF' + buildStudentImportTemplateCsv()
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = studentImportTemplateFileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function fillExample() {
  text.value = buildStudentImportTemplateCsv()
}

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    text.value = String(reader.result ?? '')
  }
  reader.readAsText(file, 'utf-8')
}

async function onSubmit() {
  if (rows.value.length === 0) return
  submitting.value = true
  result.value = null
  try {
    const res = await $fetch<StudentImportResult>('/api/admin/students/import', {
      method: 'POST',
      headers: authHeaders(),
      body: { students: rows.value }
    })
    result.value = res
    if (res.ok && res.inserted + res.updated > 0) emit('imported')
  } catch (err: unknown) {
    const data = (err as { data?: { message?: string } })?.data
    result.value = {
      ok: false,
      inserted: 0,
      updated: 0,
      errors: [],
      message: data?.message || '导入失败，请稍后重试'
    }
  } finally {
    submitting.value = false
  }
}

function reset() {
  text.value = ''
  rows.value = []
  parseError.value = null
  result.value = null
  if (fileInput.value) fileInput.value.value = ''
}
</script>