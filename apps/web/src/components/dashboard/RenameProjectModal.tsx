"use client"

import React, { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useScreenReader } from '@/hooks/use-accessibility'
import { X, Edit } from "lucide-react"

interface RenameProjectModalProps {
  isOpen: boolean
  onClose: () => void
  onRenameProject: (newName: string, newDescription?: string) => Promise<void>
  currentName: string
  currentDescription?: string
}

export function RenameProjectModal({ 
  isOpen, 
  onClose, 
  onRenameProject,
  currentName,
  currentDescription
}: RenameProjectModalProps) {
  const { announce } = useScreenReader()
  const [projectName, setProjectName] = useState(currentName)
  const [projectDescription, setProjectDescription] = useState(currentDescription || "")
  const [isRenaming, setIsRenaming] = useState(false)
  const [error, setError] = useState("")
  const modalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setProjectName(currentName)
      setProjectDescription(currentDescription || "")
      setError("")
      // Focus input when modal opens
      setTimeout(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
        announce('Rename project modal opened')
      }, 100)
    }
  }, [isOpen, currentName, currentDescription, announce])

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen])

  // Focus trap within modal
  useEffect(() => {
    if (!isOpen) return

    const modal = modalRef.current
    if (!modal) return

    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0] as HTMLElement
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement

    const handleTab = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault()
            lastElement.focus()
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault()
            firstElement.focus()
          }
        }
      }
    }

    modal.addEventListener('keydown', handleTab)
    return () => modal.removeEventListener('keydown', handleTab)
  }, [isOpen])

  const handleClose = () => {
    if (!isRenaming) {
      onClose()
      announce('Rename project modal closed')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!projectName.trim()) {
      setError("Project name is required")
      announce("Project name is required")
      return
    }

    if (projectName.trim() === currentName.trim() && projectDescription.trim() === (currentDescription || "").trim()) {
      // No changes made
      onClose()
      return
    }

    setIsRenaming(true)
    setError("")

    try {
      await onRenameProject(projectName.trim(), projectDescription.trim() || undefined)
      announce(`Project renamed to "${projectName}" successfully`)
      onClose()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to rename project"
      setError(errorMessage)
      announce(errorMessage)
    } finally {
      setIsRenaming(false)
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40"
        onClick={handleClose}
        aria-hidden="true"
      />
      
      {/* Modal */}
      <div 
        ref={modalRef}
        className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg shadow-xl z-50 w-full max-w-md mx-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rename-project-title"
        aria-describedby="rename-project-description"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <h2 id="rename-project-title" className="text-xl font-semibold text-[var(--text)]">
            Rename Project
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={handleClose}
            disabled={isRenaming}
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div id="rename-project-description" className="sr-only">
            Update the project name and description
          </div>
          
          <div className="space-y-4">
            {/* Project Name */}
            <div>
              <label htmlFor="project-name" className="block text-sm font-medium text-[var(--text)] mb-2">
                Project Name <span className="text-red-400" aria-label="required">*</span>
              </label>
              <input
                ref={inputRef}
                id="project-name"
                type="text"
                value={projectName}
                onChange={(e) => {
                  setProjectName(e.target.value)
                  if (error) setError("")
                }}
                className="w-full bg-[var(--dark)] border border-[var(--border)] rounded-lg px-3 py-2 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)]"
                placeholder="Enter project name"
                maxLength={100}
                aria-required="true"
                aria-describedby={error ? "project-name-error" : undefined}
                disabled={isRenaming}
              />
              <div className="mt-1 text-xs text-[var(--text-muted)]">
                {projectName.length}/100 characters
              </div>
            </div>

            {/* Project Description */}
            <div>
              <label htmlFor="project-description" className="block text-sm font-medium text-[var(--text)] mb-2">
                Description <span className="text-[var(--text-muted)]">(optional)</span>
              </label>
              <textarea
                id="project-description"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                className="w-full bg-[var(--dark)] border border-[var(--border)] rounded-lg px-3 py-2 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] resize-none"
                placeholder="Brief description of your project"
                rows={3}
                maxLength={500}
                disabled={isRenaming}
              />
              <div className="mt-1 text-xs text-[var(--text-muted)]">
                {projectDescription.length}/500 characters
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div 
                id="project-name-error"
                className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400"
                role="alert"
              >
                {error}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <Button
              type="button"
              variant="outline"
              className="flex-1 text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)]"
              onClick={handleClose}
              disabled={isRenaming}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              disabled={!projectName.trim() || isRenaming}
            >
              {isRenaming ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[var(--dark)] mr-2" />
                  Renaming...
                </>
              ) : (
                <>
                  <Edit className="w-4 h-4 mr-2" />
                  Rename Project
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </>
  )
}

