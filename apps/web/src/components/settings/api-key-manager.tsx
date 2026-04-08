'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { Key, Plus, Trash2, Edit2, Check, X, Eye, EyeOff, ExternalLink, AlertCircle, CheckCircle } from 'lucide-react';
import APIKeyManager, { API_PROVIDERS } from '@/lib/api-key-manager';
import { toast } from 'sonner';

interface UserAPIKey {
  id: string;
  providerType: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
  maskedKey: string;
}

interface UserPlan {
  plan: string;
  aiGenerationsUsed: number;
  aiGenerationsLimit: number;
  remainingGenerations: number;
  hasUnlimitedGenerations: boolean;
}

interface APIKeyFormData {
  providerType: string;
  name: string;
  apiKey: string;
}

export default function APIKeyManagerComponent() {
  const { userId } = useAuth();
  const [apiKeys, setApiKeys] = useState<UserAPIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState<{ [key: string]: boolean }>({});
  const [userPlan, setUserPlan] = useState<UserPlan | null>(null);
  
  const [formData, setFormData] = useState<APIKeyFormData>({
    providerType: 'anthropic',
    name: '',
    apiKey: ''
  });

  const [editFormData, setEditFormData] = useState({
    name: '',
    isActive: true
  });

  useEffect(() => {
    if (userId) {
      fetchAPIKeys();
    }
  }, [userId]);

  const fetchAPIKeys = async () => {
    try {
      const [keysResponse, planResponse] = await Promise.all([
        fetch('/api/user/api-keys'),
        fetch('/api/user/plan')
      ]);
      
      if (keysResponse.ok) {
        const keysData = await keysResponse.json();
        setApiKeys(keysData.apiKeys || []);
      }
      
      if (planResponse.ok) {
        const planData = await planResponse.json();
        setUserPlan(planData);
      }
    } catch (error) {
      console.error('Error fetching API keys:', error);
      toast.error('Failed to fetch API keys');
    } finally {
      setLoading(false);
    }
  };

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.apiKey.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('/api/user/api-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('API key added successfully');
        setFormData({ providerType: 'anthropic', name: '', apiKey: '' });
        setShowAddForm(false);
        fetchAPIKeys();
      } else {
        toast.error(data.error || 'Failed to add API key');
      }
    } catch (error) {
      console.error('Error adding API key:', error);
      toast.error('Failed to add API key');
    }
  };

  const handleUpdateKey = async (keyId: string) => {
    try {
      const response = await fetch(`/api/user/api-keys?id=${keyId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editFormData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('API key updated successfully');
        setEditingKey(null);
        fetchAPIKeys();
      } else {
        toast.error(data.error || 'Failed to update API key');
      }
    } catch (error) {
      console.error('Error updating API key:', error);
      toast.error('Failed to update API key');
    }
  };

  const handleDeleteKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/user/api-keys?id=${keyId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('API key deleted successfully');
        fetchAPIKeys();
      } else {
        toast.error(data.error || 'Failed to delete API key');
      }
    } catch (error) {
      console.error('Error deleting API key:', error);
      toast.error('Failed to delete API key');
    }
  };

  const handleTestKey = async (providerType: string, apiKey: string) => {
    setTestingKey(apiKey);
    
    try {
      const result = await APIKeyManager.testKey(apiKey, providerType);
      
      if (result.valid) {
        toast.success(`API key is valid! Tested with model: ${result.model}`);
      } else {
        toast.error(`API key test failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Error testing API key:', error);
      toast.error('Failed to test API key');
    } finally {
      setTestingKey(null);
    }
  };

  const getProviderInfo = (providerType: string) => {
    return API_PROVIDERS.find(p => p.type === providerType);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gold/10 rounded w-48 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gold/10 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text flex items-center">
            <Key className="w-6 h-6 mr-2 text-[var(--gold)]" />
            API Keys
          </h2>
          <p className="text-text-muted mt-1">Manage your own AI provider API keys</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gold hover:bg-gold/80 text-dark font-medium px-4 py-2 rounded-lg transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add API Key
        </button>
      </div>

      {/* Usage Information */}
      {userPlan && (
        <div className="bg-dark2 border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-text mb-4">Your Usage</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gold">{userPlan.aiGenerationsUsed}</div>
              <div className="text-sm text-text-muted">Generations Used</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gold">
                {userPlan.hasUnlimitedGenerations ? '∞' : userPlan.aiGenerationsLimit}
              </div>
              <div className="text-sm text-text-muted">
                {userPlan.hasUnlimitedGenerations ? 'Unlimited' : 'Plan Limit'}
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gold">
                {userPlan.hasUnlimitedGenerations ? '∞' : userPlan.remainingGenerations}
              </div>
              <div className="text-sm text-text-muted">Remaining</div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-text">Current Plan: </span>
                <span className="text-sm font-bold text-gold uppercase">{userPlan.plan}</span>
              </div>
              {!userPlan.hasUnlimitedGenerations && (
                <div className="text-right">
                  <button className="text-sm text-gold hover:text-gold/80 transition-colors">
                    Upgrade to Pro for unlimited generations →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add API Key Form */}
      {showAddForm && (
        <div className="bg-dark2 border border-border rounded-lg p-6">
          <h4 className="text-lg font-medium text-text mb-4">Add New API Key</h4>
          <form onSubmit={handleAddKey} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                AI Provider
              </label>
              <select
                value={formData.providerType}
                onChange={(e) => setFormData({ ...formData, providerType: e.target.value, name: '' })}
                className="w-full px-3 py-2 bg-dark border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-gold"
              >
                {API_PROVIDERS.map((provider) => (
                  <option key={provider.type} value={provider.type}>
                    {provider.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Key Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., My Personal Claude Key"
                className="w-full px-3 py-2 bg-dark border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-2">
                API Key
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  placeholder={getProviderInfo(formData.providerType)?.keyPrefix || 'Enter your API key'}
                  className="w-full px-3 py-2 pr-20 bg-dark border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <button
                  type="button"
                  onClick={() => handleTestKey(formData.providerType, formData.apiKey)}
                  disabled={!formData.apiKey || testingKey === formData.apiKey}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 px-2 py-1 text-xs bg-gold/10 text-gold rounded hover:bg-gold/20 transition-colors disabled:opacity-50"
                >
                  {testingKey === formData.apiKey ? 'Testing...' : 'Test'}
                </button>
              </div>
              {getProviderInfo(formData.providerType) && (
                <p className="text-xs text-text-muted mt-1">
                  Expected format: {getProviderInfo(formData.providerType)?.keyPrefix || 'No prefix'}{' '}
                  <a
                    href={getProviderInfo(formData.providerType)?.documentation}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold hover:underline ml-1"
                  >
                    <ExternalLink className="w-3 h-3 inline" />
                  </a>
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-gold text-black rounded-lg hover:bg-gold/90 transition-colors"
              >
                Add Key
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setFormData({ providerType: 'anthropic', name: '', apiKey: '' });
                }}
                className="flex-1 px-4 py-2 bg-dark border border-border text-text rounded-lg hover:bg-dark/50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* API Keys List */}
      <div className="space-y-4">
        {apiKeys.length === 0 ? (
          <div className="text-center py-12 bg-dark2 border border-border rounded-lg">
            <Key className="w-12 h-12 text-gold/30 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-text mb-2">No API Keys Yet</h4>
            <p className="text-text-muted mb-4">
              Add your own API keys to use your preferred AI providers without limits
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gold text-black rounded-lg hover:bg-gold/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Your First API Key
            </button>
          </div>
        ) : (
          apiKeys.map((apiKey) => {
            const providerInfo = getProviderInfo(apiKey.providerType);
            const isEditing = editingKey === apiKey.id;

            return (
              <div
                key={apiKey.id}
                className="bg-dark2 border border-border rounded-lg p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-gold/10 rounded-lg flex items-center justify-center">
                        <Key className="w-5 h-5 text-gold" />
                      </div>
                      <div>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editFormData.name}
                            onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                            className="px-2 py-1 bg-dark border border-border rounded text-text focus:outline-none focus:ring-2 focus:ring-gold"
                          />
                        ) : (
                          <h4 className="text-lg font-medium text-text">{apiKey.name}</h4>
                        )}
                        <p className="text-sm text-text-muted">
                          {providerInfo?.name} • {apiKey.providerType.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-text-muted">
                      <span className="flex items-center gap-1">
                        {apiKey.isActive ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-yellow-500" />
                        )}
                        {apiKey.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span>Added {formatDate(apiKey.createdAt)}</span>
                      {apiKey.lastUsedAt && (
                        <span>Last used {formatDate(apiKey.lastUsedAt)}</span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <code className="px-2 py-1 bg-dark border border-border rounded text-xs text-text-muted font-mono">
                        {showKey[apiKey.id] ? apiKey.maskedKey : '••••••••••••••••'}
                      </code>
                      <button
                        onClick={() => setShowKey({ ...showKey, [apiKey.id]: !showKey[apiKey.id] })}
                        className="text-gold hover:text-gold/80 transition-colors"
                      >
                        {showKey[apiKey.id] ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => handleUpdateKey(apiKey.id)}
                          className="p-2 text-green-500 hover:text-green-400 transition-colors"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingKey(null);
                            setEditFormData({ name: '', isActive: true });
                          }}
                          className="p-2 text-red-500 hover:text-red-400 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setEditingKey(apiKey.id);
                            setEditFormData({
                              name: apiKey.name,
                              isActive: apiKey.isActive
                            });
                          }}
                          className="p-2 text-gold hover:text-gold/80 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteKey(apiKey.id)}
                          className="p-2 text-red-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <label className="flex items-center gap-2 text-sm text-text">
                      <input
                        type="checkbox"
                        checked={editFormData.isActive}
                        onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                        className="rounded border-border bg-dark text-gold focus:ring-gold"
                      />
                      Active
                    </label>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Info Section */}
      <div className="bg-gold/5 border border-gold/20 rounded-lg p-4">
        <h4 className="font-medium text-text mb-2">Why add your own API keys?</h4>
        <ul className="space-y-1 text-sm text-text-muted">
          <li>• Use your preferred AI providers (OpenAI, Anthropic, Google, etc.)</li>
          <li>• Full control over model selection and parameters</li>
          <li>• Pay only for what you use directly to the provider</li>
          <li>• Your keys are encrypted and stored securely</li>
          {userPlan?.hasUnlimitedGenerations ? (
            <li>• Unlimited generations with your own API keys</li>
          ) : (
            <li>• Extend your free plan limits with your own API keys</li>
          )}
        </ul>
      </div>
    </div>
  );
}
