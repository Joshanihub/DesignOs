'use client';

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Lock, 
  Key, 
  Smartphone, 
  History, 
  Trash2, 
  CheckCircle, 
  AlertCircle,
  RefreshCcw,
  SmartphoneIcon,
  MonitorIcon,
  GlobeIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';
// Native date formatter instead of date-fns to avoid dependency issues
const formatDate = (date: Date, options: Intl.DateTimeFormatOptions) => {
  return new Intl.DateTimeFormat('en-US', options).format(date);
};

export default function SecuritySettingsPage() {
  const { user } = useUnifiedAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [step, setStep] = useState<'status' | 'setup'>('status');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; content: string } | null>(null);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [sessRes, logsRes, statusRes] = await Promise.all([
        fetch('/api/auth/sessions'),
        fetch('/api/auth/security-logs'),
        fetch('/api/auth/2fa/status')
      ]);

      if (sessRes.ok) setSessions(await sessRes.json());
      if (logsRes.ok) setLogs(await logsRes.json());
      if (statusRes.ok) {
        const { isEnabled } = await statusRes.json();
        setIs2FAEnabled(isEnabled);
      }
    } catch (error) {
      console.error('Failed to fetch security data', error);
    }
  };

  const handleStart2FASetup = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/setup', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setQrCodeUrl(data.qrCodeUrl);
        setStep('setup');
      } else {
        setMessage({ type: 'error', content: data.error || 'Failed to start 2FA setup' });
      }
    } catch (err) {
      setMessage({ type: 'error', content: 'An unexpected error occurred' });
    }
    setIsLoading(false);
  };

  const handleVerify2FA = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: verificationCode }),
      });
      const data = await res.json();
      if (res.ok) {
        setIs2FAEnabled(true);
        setStep('status');
        setMessage({ type: 'success', content: 'Two-factor authentication enabled successfully!' });
        fetchData();
      } else {
        setMessage({ type: 'error', content: data.error || 'Invalid verification code' });
      }
    } catch (err) {
      setMessage({ type: 'error', content: 'Failed to verify code' });
    }
    setIsLoading(false);
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/auth/sessions/${sessionId}`, { method: 'DELETE' });
      if (res.ok) {
        setSessions(sessions.filter(s => s.id !== sessionId));
        setMessage({ type: 'success', content: 'Session revoked successfully' });
      }
    } catch (err) {
      setMessage({ type: 'error', content: 'Failed to revoke session' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Shield className="text-gold w-8 h-8" />
          Security & Access
        </h1>
        <p className="text-gray-400 mt-2">Manage your account security, two-factor authentication, and active sessions.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${message.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.content}
        </div>
      )}

      {/* 2FA Section */}
      <section className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-900/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gold/10 rounded-lg">
              <Smartphone className="text-gold w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Two-Factor Authentication</h2>
              <p className="text-sm text-gray-500">Protect your account with an extra layer of security.</p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${is2FAEnabled ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
            {is2FAEnabled ? 'Enabled' : 'Disabled'}
          </div>
        </div>

        <div className="p-6">
          {step === 'status' ? (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-md">
                <p className="text-gray-300">
                  TOTP (Time-based One-Time Password) uses an app like Google Authenticator or 1Password to generate a code when you log in.
                </p>
              </div>
              <Button 
                onClick={handleStart2FASetup}
                disabled={is2FAEnabled || isLoading}
                className={is2FAEnabled ? 'bg-gray-800 text-gray-400' : 'bg-gold hover:bg-gold/90 text-black'}
              >
                {is2FAEnabled ? 'Already Configured' : 'Setup 2FA Authenticator'}
              </Button>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="bg-white p-4 rounded-xl border-4 border-gold shadow-lg shadow-gold/20">
                  {qrCodeUrl ? <img src={qrCodeUrl} alt="2FA QR Code" className="w-48 h-48" /> : <div className="w-48 h-48 animate-pulse bg-gray-200" />}
                </div>
                <div className="flex-1 space-y-4">
                  <h3 className="font-bold text-white">1. Scan this QR Code</h3>
                  <p className="text-sm text-gray-400">Open your authenticator app and scan the code. If you can't scan, you can manually enter the secret.</p>
                  <div className="bg-gray-950 p-3 rounded-lg border border-gray-800 flex justify-between items-center group">
                    <code className="text-gold font-mono text-xs tracking-widest uppercase">Secret Hidden</code>
                    <Button variant="ghost" size="sm" className="h-8 text-xs text-gray-500 hover:text-white">Copy Key</Button>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-800">
                <h3 className="font-bold text-white">2. Enter Verification Code</h3>
                <p className="text-sm text-gray-400">Type the 6-digit code from your app below to verify setup.</p>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000 000"
                    className="bg-gray-950 border border-gray-800 rounded-lg px-6 py-3 text-2xl font-mono tracking-[0.5em] text-gold text-center focus:ring-2 focus:ring-gold outline-none w-64"
                  />
                  <Button 
                    onClick={handleVerify2FA}
                    disabled={verificationCode.length !== 6 || isLoading}
                    className="bg-gold text-white px-8"
                  >
                    {isLoading ? 'Verifying...' : 'Verify & Enable'}
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => setStep('status')}
                    className="text-gray-500 hover:text-white"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Active Sessions Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-2">
          <History className="text-gold w-5 h-5" />
          <h2 className="text-xl font-bold text-white">Active Sessions</h2>
        </div>
        <div className="bg-gray-900/50 rounded-xl border border-gray-800 divide-y divide-gray-800">
          {sessions.length === 0 ? (
            <div className="p-12 text-center text-gray-500">Loading active sessions...</div>
          ) : sessions.map((session) => (
            <div key={session.id} className="p-6 flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gray-800 rounded-lg group-hover:bg-gold/10 transition-colors">
                  {session.user_agent.toLowerCase().includes('mobile') ? <SmartphoneIcon className="w-5 h-5 text-gray-400 group-hover:text-gold" /> : <MonitorIcon className="w-5 h-5 text-gray-400 group-hover:text-gold" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{session.user_agent.split(')')[0].split('(')[1] || 'Unknown Device'}</span>
                    {session.isCurrent && <span className="bg-gold/20 text-gold text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Current Session</span>}
                  </div>
                  <div className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                    <GlobeIcon className="w-3 h-3" />
                    {session.ip_address} • Last active {formatDate(new Date(session.created_at), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                  </div>
                </div>
              </div>
              {!session.isCurrent && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => handleRevokeSession(session.id)}
                  className="text-gray-500 hover:text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Revoke
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Audit Logs Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-2">
          <Shield className="text-gold w-5 h-5" />
          <h2 className="text-xl font-bold text-white">Security Audit Log</h2>
        </div>
        <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-widest">
                <th className="px-6 py-4 font-medium">Event</th>
                <th className="px-6 py-4 font-medium">IP Address</th>
                <th className="px-6 py-4 font-medium">Timestamp</th>
                <th className="px-6 py-4 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {logs.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-500">No security events recorded</td></tr>
              ) : logs.map((log) => (
                <tr key={log.id} className="text-sm hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <span className={`font-bold ${log.action.includes('SUCCESS') || log.action.includes('ENABLED') ? 'text-green-400' : log.action.includes('FAIL') ? 'text-red-400' : 'text-white'}`}>
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-gray-400">{log.ip_address}</td>
                  <td className="px-6 py-4 text-gray-500">{formatDate(new Date(log.created_at), { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' })}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-gold hover:underline text-xs">View Data</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
