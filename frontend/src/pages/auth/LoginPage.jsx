import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { LogIn, Lock, Mail, Shield, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: 'admin@inventio.com',
      password: 'password123',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    const result = await login(data.email, data.password);
    setIsSubmitting(false);

    if (result.success) {
      toast.success(`Welcome back, ${result.user.name}!`, 'Authentication Successful');
      navigate(from, { replace: true });
    } else {
      toast.error(result.message || 'Invalid email or password.');
    }
  };

  const handleQuickDemo = (email, role) => {
    setValue('email', email);
    setValue('password', 'password123');
    toast.info(`Pre-filled credentials for ${role} demo account.`);
  };

  return (
    <div className="min-h-screen bg-[#090D16] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 shadow-xl shadow-indigo-500/25 mb-4">
            <span className="text-2xl font-extrabold text-white">I</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
            Inventio SaaS
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Enterprise Inventory Management & Real-time Operations
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-800">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="admin@inventio.com"
              prefixIcon={Mail}
              error={errors.email?.message}
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address format',
                },
              })}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              prefixIcon={Lock}
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isSubmitting}
              icon={LogIn}
            >
              Sign In to Workspace
            </Button>
          </form>

          {/* Quick Demo Accounts Selection */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-center mb-3">
              One-Click Portfolio Demo Accounts
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('admin@inventio.com', 'Admin')}
                className="flex items-center justify-between p-2.5 rounded-xl bg-indigo-950/30 hover:bg-indigo-950/60 border border-indigo-500/30 text-left transition group cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                    <Shield className="w-3.5 h-3.5" />
                    Admin
                  </div>
                  <p className="text-[10px] text-slate-400">Full Access</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-x-0.5 transition" />
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('staff@inventio.com', 'Staff')}
                className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-950/30 hover:bg-emerald-950/60 border border-emerald-500/30 text-left transition group cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                    <User className="w-3.5 h-3.5" />
                    Staff
                  </div>
                  <p className="text-[10px] text-slate-400">Logistics & Stock</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 transition" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
