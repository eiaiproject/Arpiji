import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Download, WifiOff, X } from 'lucide-react'
import { create } from 'zustand'
import { Button, useApp, useNotice } from './ui'
import { saveSettings } from './database/db'
interface Prompt extends Event {
  prompt: () => Promise<void>
}
const useInstall = create<{ prompt?: Prompt; installed: boolean }>(() => ({
  installed:
    matchMedia('(display-mode: standalone)').matches ||
    !!(navigator as Navigator & { standalone?: boolean }).standalone,
}))
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  useInstall.setState({ prompt: e as Prompt })
})
window.addEventListener('appinstalled', () =>
  useInstall.setState({ installed: true, prompt: undefined }),
)
export function Install({ banner = false }: Readonly<{ banner?: boolean }>) {
  const { t, settings, run } = useApp()
  const { installed, prompt } = useInstall()
  if (installed) return banner ? null : <p>{t('installed')}</p>
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  if ((!prompt && !ios) || (banner && settings.dismissed)) return null
  return (
    <div className="row">
      {prompt ? (
        <Button
          onClick={() =>
            run(async () => {
              await prompt.prompt()
              useInstall.setState({ prompt: undefined })
            }, '')
          }
        >
          <Download />
          {t('install')}
        </Button>
      ) : (
        <p>{t('ios')}</p>
      )}
      {banner && (
        <Button
          variant="ghost"
          aria-label={t('close')}
          onClick={() => run(() => saveSettings({ ...settings, dismissed: true }), '')}
        >
          <X />
        </Button>
      )}
    </div>
  )
}
export function Pwa() {
  const { t, notify } = useApp()
  const [online, setOnline] = useState(navigator.onLine)
  const {
    needRefresh: [refresh],
    updateServiceWorker,
  } = useRegisterSW({
    onOfflineReady: () => {
      if (!useNotice.getState().message) notify(t('cached'))
    },
    onRegisterError: (e) => {
      console.error(e)
      notify(t('installError'))
    },
  })
  useEffect(() => {
    const change = () => setOnline(navigator.onLine)
    window.addEventListener('online', change)
    window.addEventListener('offline', change)
    return () => {
      window.removeEventListener('online', change)
      window.removeEventListener('offline', change)
    }
  }, [])
  return (
    <>
      {!online && (
        <span className="row">
          <WifiOff />
          {t('offline')}
        </span>
      )}
      {refresh && (
        <Button
          onClick={() => {
            if (confirm(t('unsaved'))) void updateServiceWorker(true)
          }}
        >
          {t('update')}
        </Button>
      )}
    </>
  )
}
