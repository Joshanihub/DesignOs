// @ts-nocheck
"use client"

import * as React from "react"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "./toast"
import { useToast } from "./use-toast"

export function Toaster() {
  const { toasts } = useToast()

  const renderToasts = (): any => {
    return (toasts as any[]).map(function (toast: any) {
      const { id, title, description, action, ...props } = toast
      return (
        <Toast key={id} {...props}>
          <div className="grid gap-1">
            {title && <ToastTitle>{title as any}</ToastTitle>}
            {description && <ToastDescription>{description as any}</ToastDescription>}
          </div>
          {action as any}
          <ToastClose />
        </Toast>
      )
    })
  }

  return (
    <ToastProvider>
      {renderToasts()}
      <ToastViewport />
    </ToastProvider>
  )
}

