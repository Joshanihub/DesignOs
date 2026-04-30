'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Puzzle, Settings, Download, Check, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog'
import { PluginManager } from './PluginManager'
import { usePluginManager } from '@/hooks/use-plugin-manager'

interface PluginManagerButtonProps {
  variant?: 'default' | 'compact' | 'menu'
  showBadge?: boolean
}

export const PluginManagerButton: React.FC<PluginManagerButtonProps> = ({ 
  variant = 'default',
  showBadge = true 
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const { installedPlugins, pluginsWithUpdates } = usePluginManager()

  const getButtonContent = () => {
    switch (variant) {
      case 'compact':
        return (
          <div className="flex items-center gap-2">
            <Puzzle className="w-4 h-4" />
            {showBadge && pluginsWithUpdates.length > 0 && (
              <Badge variant="destructive" className="w-2 h-2 p-0" />
            )}
          </div>
        )
      
      case 'menu':
        return (
          <div className="flex items-center gap-2">
            <Puzzle className="w-4 h-4" />
            <span>Plugins</span>
            {showBadge && pluginsWithUpdates.length > 0 && (
              <Badge variant="secondary" className="ml-auto">
                {pluginsWithUpdates.length}
              </Badge>
            )}
          </div>
        )
      
      default:
        return (
          <div className="flex items-center gap-2">
            <Puzzle className="w-4 h-4" />
            <span>Plugin Manager</span>
            {showBadge && pluginsWithUpdates.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {pluginsWithUpdates.length} update{pluginsWithUpdates.length > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        )
    }
  }

  return (
    <>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant={variant === 'compact' ? 'ghost' : 'default'}
            size={variant === 'compact' ? 'sm' : 'default'}
            className="relative"
          >
            {getButtonContent()}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl h-[80vh] p-0">
          <PluginManager 
            isOpen={dialogOpen} 
            onClose={() => setDialogOpen(false)} 
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

// Quick access dropdown component
export const PluginQuickAccess: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { installedPlugins, enabledPlugins, pluginsWithUpdates } = usePluginManager()

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
      >
        <Settings className="w-4 h-4" />
        <span>Plugins</span>
        {pluginsWithUpdates.length > 0 && (
          <Badge variant="destructive" className="ml-1">
            {pluginsWithUpdates.length}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute top-full left-0 mt-1 w-64 bg-[var(--dark2)] border border-[var(--border)] rounded-lg shadow-lg z-50"
        >
          <div className="p-2">
            <div className="px-3 py-2 text-sm font-medium text-[var(--text)]">
              Plugin Status
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center justify-between px-3 py-2 text-sm">
                <span className="text-[var(--text-muted)]">Installed</span>
                <Badge variant="secondary">{installedPlugins.length}</Badge>
              </div>
              
              <div className="flex items-center justify-between px-3 py-2 text-sm">
                <span className="text-[var(--text-muted)]">Enabled</span>
                <Badge variant="secondary">{enabledPlugins.length}</Badge>
              </div>
              
              {pluginsWithUpdates.length > 0 && (
                <div className="flex items-center justify-between px-3 py-2 text-sm">
                  <span className="text-[var(--text-muted)] flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-yellow-400" />
                    Updates
                  </span>
                  <Badge variant="destructive">{pluginsWithUpdates.length}</Badge>
                </div>
              )}
            </div>
            
            <div className="border-t border-[var(--border)] mt-2 pt-2">
              <PluginManagerButton variant="menu" showBadge={false} />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default PluginManagerButton
