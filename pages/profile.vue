<template>
  <section class="mx-auto max-w-2xl px-4 py-10">
    <NuxtLink to="/" class="mb-4 inline-block text-sm text-brand-600 hover:underline">← 返回首页</NuxtLink>
    <div class="mb-6">
      <h1 class="text-2xl font-semibold text-slate-900">我的档案</h1>
    </div>

    <div v-if="!studentNo" class="card text-center">
      <p class="text-sm text-slate-500">请先在首页输入学号进入。</p>
      <NuxtLink to="/" class="btn btn-primary mt-4">去首页</NuxtLink>
    </div>
    <div v-else-if="loading" class="py-16 text-center text-sm text-slate-400">加载中…</div>
    <div v-else-if="error" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </div>
    <div v-else-if="student" class="card">
      <div class="flex items-center gap-3">
        <div class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-semibold text-white">
          {{ student.name.slice(0, 1) }}
        </div>
        <div>
          <p class="text-lg font-semibold text-slate-900">{{ student.name }}</p>
          <p class="text-sm text-slate-500">{{ student.college }} · {{ student.major }}</p>
        </div>
      </div>

      <dl class="mt-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div class="flex justify-between border-b border-slate-100 pb-2">
          <dt class="text-slate-500">学号</dt>
          <dd class="font-medium text-slate-900">{{ student.studentNo }}</dd>
        </div>
        <div class="flex justify-between border-b border-slate-100 pb-2">
          <dt class="text-slate-500">辅导员</dt>
          <dd class="font-medium text-slate-900">{{ student.counselor }}</dd>
        </div>
        <div class="flex justify-between border-b border-slate-100 pb-2">
          <dt class="text-slate-500">宿舍</dt>
          <dd class="font-medium text-slate-900">{{ student.dormBuilding }} {{ student.dormRoom }}</dd>
        </div>
        <div class="flex justify-between border-b border-slate-100 pb-2">
          <dt class="text-slate-500">手机号</dt>
          <dd class="font-medium text-slate-900">{{ student.phone }}</dd>
        </div>
      </dl>

      <p class="mt-4 text-xs text-slate-400">档案由学校统一维护，如有误请联系辅导员。</p>
    </div>
  </section>
</template>

<script setup lang="ts">
const { studentNo, loadFromStorage } = useStudentSession()
const { student, loading, error, load } = useStudentData()

onMounted(async () => {
  loadFromStorage()
  if (studentNo.value) await load(studentNo.value)
})
</script>