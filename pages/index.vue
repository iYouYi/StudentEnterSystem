<template>
  <section class="mx-auto max-w-3xl px-4 py-10 sm:py-14">
    <div v-if="!studentNo" class="mx-auto max-w-md">
      <div class="card">
        <h1 class="text-xl font-semibold text-slate-900">新生入学引导</h1>
        <p class="mt-1 text-sm text-slate-500">请输入你的学号进入，系统将展示你的报到与入学任务进度。</p>
        <form class="mt-5 space-y-3" @submit.prevent="onEnter">
          <input
            v-model="inputNo"
            type="text"
            inputmode="numeric"
            placeholder="请输入学号，如 20261001"
            class="field text-center tracking-wider"
          />
          <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
          <button type="submit" class="btn btn-primary w-full" :disabled="loading || !inputNo.trim()">
            {{ loading ? '进入中…' : '进入' }}
          </button>
        </form>
        <p class="mt-3 text-center text-xs text-slate-400">演示学号：20261001 ~ 20261005</p>
      </div>
    </div>

    <div v-else>
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-sm text-slate-500">欢迎回来</p>
          <h1 class="text-2xl font-semibold text-slate-900">{{ student?.name || '同学' }}</h1>
          <p class="mt-0.5 text-sm text-slate-500">{{ student?.college }} · {{ student?.major }}</p>
        </div>
        <button class="btn btn-ghost" @click="onSwitch">切换学号</button>
      </div>

      <div v-if="loading" class="py-16 text-center text-sm text-slate-400">加载中…</div>
      <div v-else-if="error" class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {{ error }}
      </div>

      <template v-else>
        <div class="card mt-6">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-semibold text-slate-900">入学任务进度</h2>
            <span class="text-sm text-slate-500">{{ doneCount }} / {{ tasks.length }} 已完成</span>
          </div>
          <div class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div class="h-full rounded-full bg-brand-600 transition-all" :style="{ width: progress + '%' }"></div>
          </div>
          <p class="mt-2 text-sm text-slate-500">完成率 {{ progress }}%</p>
        </div>

        <div class="card mt-4">
          <h2 class="text-base font-semibold text-slate-900">下一步待完成</h2>
          <div v-if="nextTask" class="mt-3">
            <p class="font-medium text-slate-900">{{ nextTask.title }}</p>
            <p class="mt-1 text-sm text-slate-500">{{ nextTask.description }}</p>
            <NuxtLink :to="`/tasks/${nextTask.id}`" class="btn btn-primary mt-4">去完成</NuxtLink>
          </div>
          <p v-else class="mt-3 text-sm text-green-600">太棒了，所有任务都已完成！</p>
        </div>

        <div class="mt-4 flex flex-wrap gap-3">
          <NuxtLink to="/tasks" class="btn btn-ghost">查看全部任务</NuxtLink>
          <NuxtLink to="/profile" class="btn btn-ghost">我的档案</NuxtLink>
          <NuxtLink to="/guide" class="btn btn-ghost">入学指南</NuxtLink>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
const { studentNo, loadFromStorage, save, clear } = useStudentSession()
const { student, tasks, loading, error, load } = useStudentData()
const inputNo = ref('')

const doneCount = computed(() => tasks.value.filter((t) => t.status === 'confirmed').length)
const progress = computed(() =>
  tasks.value.length ? Math.round((doneCount.value / tasks.value.length) * 100) : 0
)
const nextTask = computed(
  () => tasks.value.find((t) => t.status === 'pending' || t.status === 'submitted') ?? null
)

onMounted(async () => {
  loadFromStorage()
  if (studentNo.value) await load(studentNo.value)
})

async function onEnter() {
  const no = inputNo.value.trim()
  if (!no) return
  const ok = await load(no)
  if (ok) save(no)
}

function onSwitch() {
  clear()
  inputNo.value = ''
  error.value = null
}
</script>