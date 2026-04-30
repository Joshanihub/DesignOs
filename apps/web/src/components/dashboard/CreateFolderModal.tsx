"use client"

import React, { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useScreenReader } from '@/hooks/use-accessibility'
import { X, FolderPlus } from "lucide-react"

interface CreateFolderModalProps {
  isOpen: boolean
  onClose: () => void
  onCreateFolder: (name: string) => Promise<void>
}

export function CreateFolderModal({ 
  isOpen, 
  onClose, 
  onCreateFolder
}: CreateFolderModalProps) {
  const { announce } = useScreenReader()
  const [folderName, setFolderName] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState("")
  const modalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFolderName("")
      setError("")
      // Focus input when modal opens
      setTimeout(() => {
        inputRef.current?.focus()
        announce('Create folder modal opened')
      }, 100)
    }
  }, [isOpen, announce])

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
    if (!isCreating) {
      onClose()
      announce('Create folder modal closed')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!folderName.trim()) {
      setError("Folder name is required")
      announce("Folder name is required")
      return
    }

    setIsCreating(true)
    setError("")

    try {
      await onCreateFolder(folderName.trim())
      announce(`Folder "${folderName}" created successfully`)
      onClose()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create folder"
      setError(errorMessage)
      announce(errorMessage)
    } finally {
      setIsCreating(false)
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
        aria-labelledby="create-folder-title"
        aria-describedby="create-folder-description"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <h2 id="create-folder-title" className="text-xl font-semibold text-[var(--text)]">
            Create New Folder
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={handleClose}
            disabled={isCreating}
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div id="create-folder-description" className="sr-only">
            Fill in the folder name below to create a new folder
          </div>
          
          <div className="space-y-4">
            {/* Folder Name */}
            <div>
              <label htmlFor="folder-name" className="block text-sm font-medium text-[var(--text)] mb-2">
                Folder Name <span className="text-red-400" aria-label="required">*</span>
              </label>
              <input
                ref={inputRef}
                id="folder-name"
                type="text"
                value={folderName}
                onChange={(e) => {
                  setFolderName(e.target.value)
                  if (error) setError("")
                }}
                className="w-full bg-[var(--dark)] border border-[var(--border)] rounded-lg px-3 py-2 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)]"
                placeholder="Enter folder name"
                maxLength={50}
                aria-required="true"
                aria-describedby={error ? "folder-name-error" : undefined}
                disabled={isCreating}
              />
              <div className="mt-1 text-xs text-[var(--text-muted)]">
                {folderName.length}/50 characters
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div 
                id="folder-name-error"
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
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              disabled={!folderName.trim() || isCreating}
            >
              {isCreating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[var(--dark)] mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <FolderPlus className="w-4 h-4 mr-2" />
                  Create Folder
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </>
  )
}

