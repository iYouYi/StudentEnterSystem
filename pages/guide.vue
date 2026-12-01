<template>
  <section class="mx-auto max-w-3xl px-4 py-10">
    <NuxtLink to="/" class="mb-4 inline-block text-sm text-brand-600 hover:underline">← 返回首页</NuxtLink>
    <h1 class="text-2xl font-semibold text-slate-900">入学指南</h1>
    <p class="mt-1 text-sm text-slate-500">报到季常见事项速查，点击分区展开查看详情。</p>

    <div class="mt-6 space-y-3">
      <details
        v-for="(item, i) in sections"
        :key="item.title"
        class="card"
        :open="i === 0"
      >
        <summary class="flex cursor-pointer items-center justify-between text-base font-semibold text-slate-900">
          <span>{{ item.title }}</span>
          <span class="text-xs font-normal text-slate-400">展开 / 收起</span>
        </summary>
        <div class="mt-3 space-y-2 text-sm leading-6 text-slate-600">
          <p v-for="(p, pi) in item.paragraphs" :key="pi">{{ p }}</p>
          <ul v-if="item.list" class="list-disc space-y-1 pl-5">
            <li v-for="(li, liIndex) in item.list" :key="liIndex">{{ li }}</li>
          </ul>
        </div>
      </details>
    </div>

    <p class="mt-6 text-center text-xs text-slate-400">以上为演示示例信息，具体以学校通知为准。</p>
  </section>
</template>

<script setup lang="ts">
interface GuideSection {
  title: string
  paragraphs: string[]
  list?: string[]
}

const sections: GuideSection[] = [
  {
    title: '报到时间与地点',
    paragraphs: [
      '报到时间：2026 年 9 月 1 日 8:30–17:30。',
      '报到地点：学校体育馆一层新生报到处，请按录取通知书上的学院分区前往。'
    ]
  },
  {
    title: '报到材料清单',
    paragraphs: ['请随身携带以下材料原件及复印件：'],
    list: ['录取通知书', '身份证及复印件 2 份', '一寸免冠照片 4 张', '党团组织关系介绍信', '学生档案（按当地要求携带）']
  },
  {
    title: '交通与接站',
    paragraphs: [
      '学校在火车站、长途汽车站设有迎新接站点，凭录取通知书可乘坐迎新专车。',
      '自驾请导航至“学校南门”，校内有临时停车区，请服从现场引导。'
    ]
  },
  {
    title: '缴费说明',
    paragraphs: [
      '学费与住宿费通过学校统一缴费平台在线缴纳，报到当天无需现场排队。',
      '家庭经济困难学生可在报到后申请绿色通道与助学贷款。'
    ]
  },
  {
    title: '宿舍、校园卡与网络',
    paragraphs: [
      '宿舍入住：到所在楼栋管理员处登记并领取钥匙。',
      '校园卡：报到后在校园卡中心激活，用于就餐、门禁与图书馆借阅。',
      '校园网：连接校园 WiFi 后使用学号登录认证。'
    ]
  },
  {
    title: '紧急联系电话',
    paragraphs: ['如遇紧急情况，请及时联系以下部门：'],
    list: ['学生工作处：0000-00000000', '保卫处（24 小时）：0000-00001110', '校医院：0000-00001200', '宿舍管理中心：0000-00001300']
  }
]
</script>