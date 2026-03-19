'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authApi } from '@/lib/api';
import { toast } from 'sonner';

// Validation schema
const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    try {
      await authApi.requestPasswordReset(data.email);
      setSubmittedEmail(data.email);
      setIsSuccess(true);
      toast.success('Password reset email sent!');
    } catch (error: any) {
      // Don't reveal if email exists or not for security
      setSubmittedEmail(data.email);
      setIsSuccess(true);
      toast.success('If an account exists, you will receive a reset email.');
    } finally {
      setIsLoading(false);
    }
  };

  // Success State
  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-display font-bold text-neutral-800 mb-2">
          Check your email
        </h2>
        <p className="text-neutral-500 mb-6">
          We've sent a password reset link to{' '}
          <span className="font-medium text-neutral-700">{submittedEmail}</span>
        </p>
        <p className="text-sm text-neutral-500 mb-8">
          Didn't receive the email? Check your spam folder or{' '}
          <button
            onClick={() => setIsSuccess(false)}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            try again
          </button>
        </p>
        <Link href="/login">
          <Button variant="outline" size="lg" className="w-full">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Sign In
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Back Link */}
      <Link
        href="/login"
        className="inline-flex items-center text-sm text-neutral-600 hover:text-neutral-800 mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Sign In
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-display font-bold text-neutral-800 mb-2">
          Forgot your password?
        </h2>
        <p className="text-neutral-500">
          No worries! Enter your email and we'll send you a reset link.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              id="email"
              type="email"
              placeholder="you@company.com"
              className="pl-10 h-11"
              {...register('email')}
            />
          </div>
          {errors.email && (
            <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Sending reset link...
            </>
          ) : (
            'Send Reset Link'
          )}
        </Button>
      </form>

      {/* Sign Up Link */}
      <p className="mt-8 text-center text-neutral-600">
        Don't have an account?{' '}
        <Link href="/register" className="font-semibold text-primary-600 hover:text-primary-700">
          Create account
        </Link>
      </p>
    </div>
  );
}