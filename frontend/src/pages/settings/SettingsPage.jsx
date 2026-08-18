import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Settings, User, Shield, Key, CheckCircle, Database, Server, Cpu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { authService } from '../../services/authService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function SettingsPage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      password: '',
    },
  });

  const onSubmitProfile = async (data) => {
    setIsSubmitting(true);
    try {
      const payload = { name: data.name, email: data.email };
      if (data.password) payload.password = data.password;

      const res = await authService.updateProfile(payload);
      updateUser(res.data);
      toast.success('Your profile settings have been updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
          System & Profile Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Configure personal credentials, API connection parameters, and check system status.
        </p>
      </div>

      {/* Profile Form Card */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-800">
        <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Profile Credentials</h3>
            <p className="text-xs text-slate-400">Update your account name, email, or access password</p>
          </div>
          <div className="ml-auto">
            <StatusBadge status={user?.role} />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name *"
              error={errors.name?.message}
              {...register('name', { required: 'Name is required' })}
            />
            <Input
              label="Email Address *"
              type="email"
              error={errors.email?.message}
              {...register('email', { required: 'Email is required' })}
            />
          </div>

          <Input
            label="New Password (optional)"
            type="password"
            placeholder="Leave empty to retain current password"
            error={errors.password?.message}
            {...register('password', {
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
            })}
          />

          <div className="flex justify-end pt-4">
            <Button type="submit" variant="primary" isLoading={isSubmitting} icon={Key}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>

      {/* System Health Diagnostics */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-800">
        <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Architecture & System Diagnostics</h3>
            <p className="text-xs text-slate-400">Connected services and tech stack runtime</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Backend API</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-sm font-bold text-white font-mono">Laravel 11</p>
            <p className="text-[11px] text-slate-400">Sanctum Token Bearer</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Database Engine</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <p className="text-sm font-bold text-white font-mono">MySQL 8.0</p>
            <p className="text-[11px] text-slate-400">Eloquent ORM & Migrations</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Frontend SPA</span>
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
            </div>
            <p className="text-sm font-bold text-white font-mono">React 19 + Vite</p>
            <p className="text-[11px] text-slate-400">Tailwind CSS & Framer Motion</p>
          </div>
        </div>
      </div>
    </div>
  );
}
