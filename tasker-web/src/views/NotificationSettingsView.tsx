import { useState } from 'react'
import type { Task } from '../features/tasks/types'
import {
  loadNotificationSettings,
  saveNotificationSettings,
  sendFeishuMessage,
  type NotificationSettings,
} from '../features/notifications/settings'

export function NotificationSettingsView({ tasks }: { tasks: Task[] }) {
  const [settings, setSettings] = useState(loadNotificationSettings)
  const [message, setMessage] = useState('')
  const update = (patch: Partial<NotificationSettings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    saveNotificationSettings(next)
    setMessage('设置已保存')
  }
  async function enableBrowser() {
    if (!('Notification' in window)) {
      setMessage('此浏览器不支持系统通知')
      return
    }
    const permission = await Notification.requestPermission()
    update({ browserEnabled: permission === 'granted' })
    if (permission !== 'granted') setMessage('未获得浏览器通知权限')
  }
  async function testFeishu() {
    if (!settings.feishuWebhook.trim()) {
      setMessage('请先填写飞书机器人 Webhook')
      return
    }
    try {
      await sendFeishuMessage(settings.feishuWebhook.trim(), tasks.filter((task) => task.status !== 'done').slice(0, 5).map((task) => task.title))
      setMessage('测试消息已提交；飞书 Webhook 不提供浏览器读取回执')
    } catch {
      setMessage('发送失败，请检查 Webhook 地址和网络')
    }
  }
  return (
    <section className="card card--pad notification-settings">
      <p className="eyebrow">通知</p>
      <h1>每日任务提醒</h1>
      <p className="muted">Tasker 会在每天首次打开且任务加载完成时发送一次今日任务提醒。浏览器关闭期间不会定时发送。</p>
      <label className="notification-setting">
        <input type="checkbox" checked={settings.dailyEnabled} onChange={(event) => update({ dailyEnabled: event.target.checked })} />
        <span><strong>开启每日提醒</strong><small>提醒内容包含当天尚未完成的任务</small></span>
      </label>
      <div className="notification-setting">
        <span><strong>浏览器系统通知</strong><small>{'Notification' in window ? `当前权限：${Notification.permission}` : '此浏览器不支持系统通知'}</small></span>
        <button className="button" onClick={() => void enableBrowser()} disabled={!('Notification' in window)}>授权并开启</button>
      </div>
      <label className="notification-setting">
        <input type="checkbox" checked={settings.feishuEnabled} onChange={(event) => update({ feishuEnabled: event.target.checked })} />
        <span><strong>飞书机器人通知</strong><small>Webhook 仅保存在当前浏览器，不会上传到 Tasker 服务器</small></span>
      </label>
      <label className="field notification-webhook">
        <span>自定义机器人 Webhook</span>
        <input type="password" autoComplete="new-password" value={settings.feishuWebhook} placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..." onChange={(event) => update({ feishuWebhook: event.target.value })} />
      </label>
      <button className="button" onClick={() => void testFeishu()}>发送测试消息</button>
      {message && <p role="status" className="muted">{message}</p>}
      <p className="notification-note">每日通知状态按此浏览器保存。要在 Tasker 未打开时也准时推送，需要额外部署定时任务服务。</p>
    </section>
  )
}
