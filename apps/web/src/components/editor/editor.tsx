"use client"

import { DesignEditor } from './design-editor'

interface EditorProps {
  projectId: string
}

export function Editor({ projectId }: EditorProps) {
  return <DesignEditor projectId={projectId} />
}

