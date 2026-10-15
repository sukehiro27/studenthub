import { watch, type Ref } from 'vue'
import type { AppNotification } from '@/composables/useNotifications'

// ─── Permission ──────────────────────────────────────────────────────────────
export const requestPermission = async (): Promise<NotificationPermission> => {
  if (!('Notification' in window)) {
    console.warn('[BrowserNotif] This browser does not support notifications.')
    return 'denied'
  }

  if (Notification.permission === 'granted') return 'granted'

  const result = await Notification.requestPermission()
  return result
}

export const isPermissionGranted = (): boolean =>
  'Notification' in window && Notification.permission === 'granted'

// ─── Core helper ─────────────────────────────────────────────────────────────

/**
 * Show a browser notification. Silently no-ops if permission is not granted.
 * @param title  Bold heading shown by the OS
 * @param options Standard NotificationOptions (body, icon, tag, data, …)
 * @param onClick Optional callback fired when the user clicks the notif
 */
export const showNotification = (
  title: string,
  options: NotificationOptions = {},
  onClick?: (event: Event) => void
): Notification | null => {
  if (!isPermissionGranted()) return null

  const notif = new Notification(title, {
    icon: options.icon ?? '/favicon.ico', // replace with your app icon path
    badge: options.badge ?? '/badge-icon.png',
    silent: false,
    ...options,
  })

  if (onClick) {
    notif.onclick = (e) => {
      window.focus()
      onClick(e)
      notif.close()
    }
  } else {
    // Default: just focus the tab
    notif.onclick = () => {
      window.focus()
      notif.close()
    }
  }

  return notif
}

// ─── Chat notifications ───────────────────────────────────────────────────────

export interface NewMessagePayload {
  senderName: string
  senderAvatar?: string
  text: string          // last message preview
  chatId: string
  isGroup?: boolean
  groupName?: string
}

/**
 * Fire a browser notification for an incoming chat message.
 * Only shows when the document is not currently focused (tab in background).
 *
 * @param payload    Message metadata
 * @param navigateTo Optional router.push / navigateTo callback on click
 */
export const notifyNewMessage = (
  payload: NewMessagePayload,
  navigateTo?: (path: string) => void
) => {
  // Don't notify if user is actively looking at the app
  if (document.hasFocus()) return

  const title = payload.isGroup && payload.groupName
    ? `${payload.senderName} in ${payload.groupName}`
    : payload.senderName

  const body = payload.text.length > 80
    ? payload.text.slice(0, 80) + '…'
    : payload.text

  showNotification(
    title,
    {
      body,
      icon: payload.senderAvatar || '/favicon.ico',
      tag: `chat-${payload.chatId}`,
      renotify: true,
    } as NotificationOptions & { renotify: boolean },
    navigateTo
      ? () => navigateTo(`/messages/${payload.chatId}`)
      : undefined
  )
}

// ─── In-app notification watcher (like / comment / share / follow) ────────────

const NOTIF_ICONS: Record<AppNotification['type'], string> = {
  like:      '❤️',
  comment:   '💬',
  share:     '🔁',
  follow:    '👤',
  commentId: '💬',
}

const NOTIF_LABELS: Record<AppNotification['type'], string> = {
  like:      'liked your post',
  comment:   'commented on your post',
  share:     'shared your post',
  follow:    'started following you',
  commentId: 'replied to your comment',
}

/**
 * Watch the reactive `notifications` array from `useNotifications()` and
 * fire browser notifications for every new unread entry.
 *
 * Call this once after `startListener()` is called (e.g. in App.vue or a layout).
 *
 * @param notifications  The `notifications` ref from `useNotifications()`
 * @param navigateTo     Optional router callback used on click
 */
export const watchAppNotifications = (
  notifications: Ref<AppNotification[]>,
  navigateTo?: (path: string) => void
) => {
  // Track known IDs so we don't re-fire on initial load
  const seenIds = new Set<string>(notifications.value.map(n => n.id))

  watch(
    notifications,
    (newList) => {
      for (const notif of newList) {
        // Skip already-seen or already-read notifications
        if (seenIds.has(notif.id)) continue
        seenIds.add(notif.id)

        if (notif.read) continue           // user already saw it elsewhere
        if (document.hasFocus()) continue  // app is in focus – in-app UI is enough

        const icon = NOTIF_ICONS[notif.type] ?? '🔔'
        const label = NOTIF_LABELS[notif.type] ?? 'interacted with your post'

        const title = `${icon} ${notif.fromUserName}`
        const body = notif.content
          ? `${label}: "${notif.content.slice(0, 60)}${notif.content.length > 60 ? '…' : ''}"`
          : label

        // Determine click destination
        const destination = notif.postId
          ? `/post/${notif.postId}`
          : `/profile/${notif.fromUserId}`

        showNotification(
          title,
          {
            body,
            icon: notif.fromUserAvatar || '/favicon.ico',
            tag: `app-notif-${notif.id}`,
          },
          navigateTo
            ? () => navigateTo(destination)
            : undefined
        )
      }
    },
    { deep: true }
  )
}