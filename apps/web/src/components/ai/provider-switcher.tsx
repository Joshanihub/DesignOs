'use client';

import React, { useState, useEffect } from 'react';
import { Settings, ChevronDown, Check, AlertCircle, Zap } from 'lucide-react';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';
import APIKeyStatusManager from '@/lib/api-key-status';
import { toast } from 'sonner';

interface ProviderStatus {
  provider: string;
  name: string;
  available: boolean;
  hasUserKey: boolean;
  hasAppKey: boolean;
  successRate: number;
  lastUsed: Date;
  isPreferred: boolean;
}

interface ProviderSwitcherProps {
  selectedProvider?: string;
  onProviderChange?: (provider: string) => void;
  showStatus?: boolean;
  compact?: boolean;
}

export default function ProviderSwitcher({
  selectedProvider = 'anthropic',
  onProviderChange,
  showStatus = true,
  compact = false
}: ProviderSwitcherProps) {
  const { user } = useUnifiedAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [providerStatuses, setProviderStatuses] = useState<ProviderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId] = useState(user?.id || '');

  const providers = [
    { id: 'anthropic', name: 'Anthropic Claude', icon: 'ð' },
    { id: 'openai', name: 'OpenAI GPT', icon: 'ð' },
    { id: 'google', name: 'Google Gemini', icon: 'ð' },
    { id: 'cohere', name: 'Cohere', icon: 'ð' },
    { id: 'mistral', name: 'Mistral AI', icon: 'ð' }
  ];

  useEffect(() => {
    fetchProviderStatuses();
  }, [userId]);

  const fetchProviderStatuses = async () => {
    try {
      // Get provider statistics from status manager
      const providerStats = APIKeyStatusManager.getAllProviderStatuses();
      const allKeyStatuses = APIKeyStatusManager.getAllKeyStatuses();
      
      const statuses: ProviderStatus[] = providers.map(provider => {
        const stats = providerStats.find(s => s.provider === provider.id);
        const userKeys = allKeyStatuses.filter(k => k.provider === provider.id && k.keyType === 'user_owned');
        const appKeys = allKeyStatuses.filter(k => k.provider === provider.id && k.keyType === 'app_managed');
        
        const hasUserKey = userKeys.length > 0;
        const hasAppKey = appKeys.length > 0;
        const available = hasUserKey || hasAppKey;
        
        return {
          provider: provider.id,
          name: provider.name,
          available,
          hasUserKey,
          hasAppKey,
          successRate: stats?.successRate || 0,
          lastUsed: stats?.lastUsed || new Date(0),
          isPreferred: provider.id === selectedProvider
        };
      });

      // Sort by availability and success rate
      statuses.sort((a, b) => {
        if (a.available !== b.available) return b.available ? 1 : -1;
        if (a.isPreferred !== b.isPreferred) return b.isPreferred ? 1 : -1;
        return b.successRate - a.successRate;
      });

      setProviderStatuses(statuses);
    } catch (error) {
      console.error('Error fetching provider statuses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProviderSelect = (provider: string) => {
    if (onProviderChange) {
      onProviderChange(provider);
    }
    setIsOpen(false);
    toast.success(`Switched to ${providers.find(p => p.id === provider)?.name}`);
  };

  const getStatusColor = (status: ProviderStatus) => {
    if (!status.available) return 'text-gray-500';
    if (status.successRate >= 0.9) return 'text-green-500';
    if (status.successRate >= 0.7) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getStatusText = (status: ProviderStatus) => {
    if (!status.available) return 'No API keys';
    if (status.successRate >= 0.9) return 'Excellent';
    if (status.successRate >= 0.7) return 'Good';
    if (status.successRate > 0) return 'Poor';
    return 'No data';
  };

  const currentProvider = providerStatuses.find(p => p.provider === selectedProvider);

  if (compact) {
    return (
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 bg-dark2 border border-border rounded-lg text-text hover:bg-dark3 transition-colors"
        >
          <span>{providers.find(p => p.id === selectedProvider)?.icon}</span>
          <span className="text-sm">
            {providers.find(p => p.id === selectedProvider)?.name}
          </span>
          <ChevronDown className="w-4 h-4" />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-2 w-64 bg-dark2 border border-border rounded-lg shadow-lg z-50">
            <div className="p-2">
              {providerStatuses.map((status) => (
                <button
                  key={status.provider}
                  onClick={() => handleProviderSelect(status.provider)}
                  disabled={!status.available}
                  className="w-full flex items-center justify-between p-2 rounded hover:bg-dark3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-2">
                    <span>{providers.find(p => p.id === status.provider)?.icon}</span>
                    <span className="text-sm">{status.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {status.isPreferred && <Check className="w-4 h-4 text-gold" />}
                    {!status.available && <AlertCircle className="w-4 h-4 text-red-500" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-dark2 border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text flex items-center">
          <Settings className="w-5 h-5 mr-2 text-gold" />
          AI Provider Settings
        </h3>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 bg-gold hover:bg-gold/80 text-black rounded-lg transition-colors"
        >
          <span>{providers.find(p => p.id === selectedProvider)?.icon}</span>
          <span className="font-medium">
            {providers.find(p => p.id === selectedProvider)?.name}
          </span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {currentProvider && (
        <div className="mb-4 p-4 bg-dark border border-border rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{providers.find(p => p.id === selectedProvider)?.icon}</span>
              <div>
                <h4 className="font-medium text-text">{currentProvider.name}</h4>
                <p className="text-sm text-text-muted">Currently selected provider</p>
              </div>
            </div>
            <div className={`text-sm font-medium ${getStatusColor(currentProvider)}`}>
              {getStatusText(currentProvider)}
            </div>
          </div>
          
          {showStatus && (
            <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-border">
              <div>
                <div className="text-xs text-text-muted">Your API Keys</div>
                <div className="text-sm font-medium text-text">
                  {currentProvider.hasUserKey ? 'Available' : 'None added'}
                </div>
              </div>
              <div>
                <div className="text-xs text-text-muted">App Keys</div>
                <div className="text-sm font-medium text-text">
                  {currentProvider.hasAppKey ? 'Available' : 'Not configured'}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {isOpen && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-text mb-3">Switch Provider</h4>
          {providerStatuses.map((status) => (
            <button
              key={status.provider}
              onClick={() => handleProviderSelect(status.provider)}
              disabled={!status.available}
              className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
                status.isPreferred
                  ? 'border-gold bg-gold/10'
                  : status.available
                  ? 'border-border hover:bg-dark3'
                  : 'border-gray-700 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{providers.find(p => p.id === status.provider)?.icon}</span>
                <div className="text-left">
                  <div className="font-medium text-text">{status.name}</div>
                  <div className="text-xs text-text-muted">
                    {status.hasUserKey && 'Your keys â¢ '}
                    {status.hasAppKey && 'App keys â¢ '}
                    {getStatusText(status)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {status.isPreferred && <Check className="w-5 h-5 text-gold" />}
                {!status.available && <AlertCircle className="w-5 h-5 text-red-500" />}
                {status.available && status.successRate >= 0.9 && (
                  <Zap className="w-5 h-5 text-green-500" />
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-border">
        <div className="text-sm text-text-muted">
          <p className="mb-2">
            <strong>Tip:</strong> The system automatically falls back to other providers if your selected provider is unavailable.
          </p>
          <p>
            Add multiple API keys for better reliability and unlimited generations.
          </p>
        </div>
      </div>
    </div>
  );
}
