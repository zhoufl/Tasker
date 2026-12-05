import * as XLSX from 'xlsx';
import type { AppContext } from '../../_shared/db';
import { error, json } from '../../_shared/http';
import { insertTask } from '../../_shared/taskWrites';
import type { Input } from '../../_shared/taskModel';

const maxBytes = 5 * 1024 * 1024;
const maxRows = 500;
const aliases: Record<string, string> = {
  title: 'title', 标题: 'title', 任务: 'title', 日程: 'title',
  date: 'date', 日期: 'date', 开始日期: 'date',
  start_time: 'start_time', starttime: 'start_time', 开始时间: 'start_time',
  end_time: 'end_time', endtime: 'end_time', 结束时间: 'end_time',
  notes: 'notes', note: 'notes', 备注: 'notes', 描述: 'notes',
  priority: 'priority', 优先级: 'priority', status: 'status', 状态: 'status',
  type: 'type', 类型: 'type', is_all_day: 'is_all_day', 全天: 'is_all_day',
  section_id: 'section_id', sectionid: 'section_id', 分类id: 'section_id', 分类编号: 'section_id',
};

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.length === 0) quoted = true;
    else if (char === ',') { row.push(cell); cell = ''; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
    } else cell += char;
  }
  if (quoted) throw new Error('CSV 包含未闭合的引号');
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

function normalizeRows(rows: unknown[][]) {
  if (!rows.length) throw new Error('文件没有可导入的数据');
  const headers = rows[0].map((value) => aliases[String(value ?? '').trim().toLowerCase()]);
  if (!headers.includes('title')) throw new Error('缺少必需列：title（或 标题）');
  if (headers.some((header) => !header)) throw new Error('文件包含不支持的列名');
  if (rows.length - 1 > maxRows) throw new Error(`一次最多导入 ${maxRows} 条日程`);
  return rows.slice(1).map((cells, index) => ({
    line: index + 2,
    input: Object.fromEntries(headers.map((header, column) => [header, String(cells[column] ?? '').trim()])),
  })).filter(({ input }) => Object.values(input).some(Boolean));
}

export async function onRequestPost(context: AppContext) {
  const batchKey = context.request.headers.get('Idempotency-Key');
  if (!batchKey || batchKey.length > 180) return error('请提供长度不超过 180 字符的 Idempotency-Key');
  let form: FormData;
  try { form = await context.request.formData(); } catch { return error('请求必须使用 multipart/form-data'); }
  const file = form.get('file');
  if (!(file instanceof File)) return error('请通过 file 字段上传 CSV 或 Excel 文件');
  if (file.size > maxBytes) return error('文件不能超过 5 MB');

  let rows: unknown[][];
  try {
    const name = file.name.toLowerCase();
    if (name.endsWith('.csv')) rows = parseCsv((await file.text()).replace(/^\uFEFF/, ''));
    else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: false });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      if (!firstSheet) return error('Excel 文件没有工作表');
      rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, raw: false, defval: '' }) as unknown[][];
    } else return error('仅支持 .csv、.xlsx 和 .xls 文件');
  } catch (cause) {
    return error(`无法解析文件：${cause instanceof Error ? cause.message : '文件格式错误'}`);
  }

  let records: ReturnType<typeof normalizeRows>;
  try { records = normalizeRows(rows); } catch (cause) {
    return error(cause instanceof Error ? cause.message : '文件格式错误');
  }
  const results: Array<{ row: number; id?: number; undoToken?: string; error?: string }> = [];
  for (const record of records) {
    const headers = new Headers(context.request.headers);
    headers.set('Idempotency-Key', `${batchKey}:${record.line}`);
    const request = new Request(context.request.url, { method: 'POST', headers });
    const response = await insertTask({ ...context, request }, record.input as Input);
    const body = await response.json() as { data?: { id?: number; undoToken?: string }; error?: string };
    if (!response.ok || !body.data?.id) results.push({ row: record.line, error: body.error ?? '导入失败' });
    else results.push({ row: record.line, id: body.data.id, undoToken: body.data.undoToken });
  }
  const imported = results.filter((result) => result.id).length;
  return json({ imported, failed: results.length - imported, results });
}
