export const studentImportFieldOrder = [
  'studentNo',
  'name',
  'college',
  'major',
  'phone',
  'dormBuilding',
  'dormRoom',
  'counselor'
] as const

export type StudentCsvRow = Record<(typeof studentImportFieldOrder)[number], string>

const HEADER_ALIASES: Record<string, string[]> = {
  studentNo: ['学号', '学生学号', 'studentno', 'student_no', 'no'],
  name: ['姓名', '名字', 'name'],
  college: ['学院', '院系', 'college'],
  major: ['专业', 'major'],
  phone: ['手机号', '手机', '电话', '联系方式', 'phone'],
  dormBuilding: ['宿舍楼', '楼栋', '宿舍楼栋', '宿舍', 'dormbuilding', 'dorm_building', 'building'],
  dormRoom: ['宿舍号', '房间号', '宿舍房号', 'dormroom', 'dorm_room', 'room'],
  counselor: ['辅导员', 'counselor']
}

function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? ''
  const commas = (firstLine.match(/,/g) || []).length
  const tabs = (firstLine.match(/\t/g) || []).length
  return tabs > commas ? '\t' : ','
}

function parseDelimited(text: string, delimiter: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
      continue
    }

    if (ch === '"') {
      inQuotes = true
    } else if (ch === delimiter) {
      row.push(field)
      field = ''
    } else if (ch === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (ch === '\r') {
      // 跳过 \r，兼容 \r\n
    } else {
      field += ch
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''))
}

export function parseStudentCsv(raw: string): { rows: StudentCsvRow[]; error?: string } {
  const text = raw.replace(/^\uFEFF/, '').trim()
  if (!text) return { rows: [], error: '导入内容为空' }

  const table = parseDelimited(text, detectDelimiter(text))
  if (table.length === 0) return { rows: [], error: '未解析到有效数据' }

  const first = table[0].map((cell) => cell.trim().toLowerCase())
  const matchedKeys = first.map((cell) => {
    for (const key of Object.keys(HEADER_ALIASES)) {
      if (HEADER_ALIASES[key].includes(cell)) return key
    }
    return null
  })

  let headerMap: Record<number, string> | null = null
  if (matchedKeys.some(Boolean)) {
    headerMap = {}
    matchedKeys.forEach((key, idx) => {
      if (key) headerMap![idx] = key
    })
    table.shift()
  }

  const rows: StudentCsvRow[] = []
  for (const cells of table) {
    const row = Object.fromEntries(studentImportFieldOrder.map((k) => [k, ''])) as StudentCsvRow
    cells.forEach((cell, idx) => {
      const key = (headerMap ? headerMap[idx] : studentImportFieldOrder[idx]) as keyof StudentCsvRow | undefined
      if (key) row[key] = cell.trim()
    })
    if (studentImportFieldOrder.some((k) => row[k] !== '')) rows.push(row)
  }

  if (rows.length === 0) return { rows: [], error: '未解析到有效数据' }
  return { rows }
}
const TEMPLATE_HEADER = ['学号', '姓名', '学院', '专业', '手机号', '宿舍楼', '房间号', '辅导员']

const TEMPLATE_SAMPLE_ROWS: string[][] = [
  ['20261006', '张三', '计算机学院', '软件工程', '13800001006', '紫荆公寓1号楼', '102', '王老师'],
  ['20261007', '李四', '数学学院', '统计学', '', '', '', '']
]

function escapeCsvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

export function buildStudentImportTemplateCsv(): string {
  return [TEMPLATE_HEADER, ...TEMPLATE_SAMPLE_ROWS]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n')
}

export const studentImportTemplateFileName = '学生导入模板.csv'