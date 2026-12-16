import { useEffect, useRef } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapApp } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'

/** True when running inside the Android (Capacitor) app rather than a browser. */
export const isNative = Capacitor.isNativePlatform()

/** One-time native setup: dark status bar to match the zinc-950 surface. */
export function initNative() {
  if (!isNative) return
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {})
  StatusBar.setBackgroundColor({ color: '#09090b' }).catch(() => {})
}

/**
 * Handle the Android hardware back button. `handler` returns true when it
 * consumed the press; otherwise the app is sent to the background (not closed,
 * so a running session keeps its timestamps and the UI state).
 */
export function useAndroidBackButton(handler) {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => {
    if (!isNative) return
    const sub = CapApp.addListener('backButton', () => {
      if (!ref.current()) CapApp.minimizeApp().catch(() => {})
    })
    return () => {
      sub.then((s) => s.remove())
    }
  }, [])
}
