import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Shield, Lock, Mail, User, Briefcase, AlertCircle, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

// Validation schema matching Django Registration expectations
const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Please enter a valid work email address'),
    role: z.enum(['data_steward', 'data_engineer', 'platform_admin'], {
      required_error: 'Please select your organizational role',
    }),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      role: 'data_steward',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    setIsLoading(true);

    try {
      await registerUser({
        name: data.fullName,
        email: data.email,
        role: data.role,
        password: data.password,
      });
      
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.email?.[0] ||
        err.response?.data?.message ||
        'Registration failed. Please check your information and try again.';
      setServerError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-md text-center">
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Account Provisioned!</h3>
        <p className="text-sm text-slate-400 mb-6">
          Welcome to DataGuard AI. Redirecting you to the sign-in portal...
        </p>
        <Loader2 className="w-5 h-5 animate-spin mx-auto text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-md">
      {/* Header Branding */}
      <div className="flex flex-col items-center mb-6 text-center">
        <div className="flex items-center justify-center w-12 h-12 mb-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
          <Shield className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          DataGuard <span className="text-cyan-400">AI</span>
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Request access to autonomous data lineage and incident healing
        </p>
      </div>

      {/* Global Error Banner */}
      {serverError && (
        <div className="flex items-center gap-3 p-4 mb-6 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Registration Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Alex Rivera"
              {...register('fullName')}
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border rounded-lg text-sm text-slate-100 placeholder-slate-500 transition-all focus:outline-none focus:ring-2 ${
                errors.fullName
                  ? 'border-red-500 focus:ring-red-500/20'
                  : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/20'
              }`}
            />
          </div>
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>
          )}
        </div>

        {/* Work Email */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-1.5">
            Work Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="email"
              placeholder="alex@datacorp.io"
              {...register('email')}
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border rounded-lg text-sm text-slate-100 placeholder-slate-500 transition-all focus:outline-none focus:ring-2 ${
                errors.email
                  ? 'border-red-500 focus:ring-red-500/20'
                  : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/20'
              }`}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
          )}
        </div>

        {/* Role Selection */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-1.5">
            Organizational Role
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
              <Briefcase className="w-4 h-4" />
            </div>
            <select
              {...register('role')}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-lg text-sm text-slate-100 transition-all focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            >
              <option value="data_steward">Data Steward (Human-in-the-Loop Approval)</option>
              <option value="data_engineer">Data Engineer (Pipeline & Catalog)</option>
              <option value="platform_admin">Platform Administrator</option>
            </select>
          </div>
          {errors.role && (
            <p className="mt-1 text-xs text-red-400">{errors.role.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-1.5">
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type="password"
              placeholder="••••••••••••"
              {...register('password')}
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border rounded-lg text-sm text-slate-100 placeholder-slate-500 transition-all focus:outline-none focus:ring-2 ${
                errors.password
                  ? 'border-red-500 focus:ring-red-500/20'
                  : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/20'
              }`}
            />
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-1.5">
            Confirm Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type="password"
              placeholder="••••••••••••"
              {...register('confirmPassword')}
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border rounded-lg text-sm text-slate-100 placeholder-slate-500 transition-all focus:outline-none focus:ring-2 ${
                errors.confirmPassword
                  ? 'border-red-500 focus:ring-red-500/20'
                  : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/20'
              }`}
            />
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-400">{errors.confirmPassword.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-sm shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Footer Link */}
      <div className="mt-6 text-center text-xs text-slate-400">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
};