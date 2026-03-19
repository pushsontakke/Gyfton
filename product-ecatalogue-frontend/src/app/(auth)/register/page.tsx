'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Mail, Lock, User, Building2, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { authApi } from '@/lib/api';
import { toast } from 'sonner';

// Validation schema
const registerSchema = z.object({
  company_name: z
    .string()
    .min(1, 'Company name is required')
    .min(2, 'Company name must be at least 2 characters'),
  full_name: z
    .string()
    .min(1, 'Full name is required')
    .min(2, 'Full name must be at least 2 characters'),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email'),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirm_password: z
    .string()
    .min(1, 'Please confirm your password'),
  accept_terms: z
    .boolean()
    .refine((val) => val === true, 'You must accept the terms and conditions'),
}).refine((data) => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      company_name: '',
      full_name: '',
      email: '',
      phone: '',
      password: '',
      confirm_password: '',
      accept_terms: false,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      // Map form data to backend expected format
      const response = await authApi.register({
        name: data.company_name,  // Backend expects 'name' for company
        admin_email: data.email,
        admin_full_name: data.full_name,
        admin_phone: data.phone,
        admin_password: data.password,
        admin_password_confirm: data.confirm_password,
      });

      // Store token if returned (auto-login after registration)
      if (response.data.token) {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('user_name', data.full_name);
      }

      toast.success('Account created successfully!');
      
      // Show loading screen before redirect
      setIsRedirecting(true);
      
      // Redirect to home page (user is now logged in)
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } catch (error: any) {
      // Log the full error for debugging
      console.error('Registration error:', error);
      console.error('Error response:', error.response?.data);
      
      // Handle validation errors from backend
      const errorData = error.response?.data;
      let message = 'Registration failed. Please try again.';
      
      if (errorData) {
        // Check for field-specific errors with user-friendly messages
        if (errorData.admin_email) {
          // Handle "User with this email already exists" error
          const emailError = Array.isArray(errorData.admin_email) 
            ? errorData.admin_email[0] 
            : errorData.admin_email;
          if (emailError.toLowerCase().includes('already exists')) {
            message = 'An account with this email already exists. Please login instead.';
          } else {
            message = emailError;
          }
        }
        else if (errorData.name) {
          const nameError = Array.isArray(errorData.name) 
            ? errorData.name[0] 
            : errorData.name;
          if (nameError.toLowerCase().includes('already exists')) {
            message = 'A company with this name already exists.';
          } else {
            message = nameError;
          }
        }
        else if (errorData.admin_full_name) {
          message = Array.isArray(errorData.admin_full_name) 
            ? errorData.admin_full_name[0] 
            : errorData.admin_full_name;
        }
        else if (errorData.admin_phone) {
          message = Array.isArray(errorData.admin_phone) 
            ? errorData.admin_phone[0] 
            : errorData.admin_phone;
        }
        else if (errorData.admin_password) {
          message = Array.isArray(errorData.admin_password) 
            ? errorData.admin_password[0] 
            : errorData.admin_password;
        }
        else if (errorData.admin_password_confirm) {
          message = Array.isArray(errorData.admin_password_confirm) 
            ? errorData.admin_password_confirm[0] 
            : errorData.admin_password_confirm;
        }
        else if (errorData.detail) {
          message = errorData.detail;
        }
        else if (errorData.non_field_errors) {
          message = Array.isArray(errorData.non_field_errors) 
            ? errorData.non_field_errors[0] 
            : errorData.non_field_errors;
        }
        else if (errorData.error) {
          message = errorData.error;
        }
        else {
          // Show first error found in response
          const firstKey = Object.keys(errorData)[0];
          if (firstKey) {
            const firstError = errorData[firstKey];
            message = Array.isArray(firstError) ? firstError[0] : String(firstError);
          }
        }
      } else if (error.message) {
        message = error.message;
      }
      
      toast.error(message);
      setIsLoading(false);
    }
  };

  // Show loading screen when redirecting after registration
  if (isRedirecting) {
    return (
      <LoadingScreen 
        message="Account created!" 
        submessage="Setting up your account..."
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-display font-bold text-neutral-800 mb-2">
          Create your account
        </h2>
        <p className="text-neutral-500">
          Start your corporate gifting journey with Gyfton
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Company Name */}
        <div>
          <label htmlFor="company_name" className="block text-sm font-medium text-neutral-700 mb-1.5">
            Company Name
          </label>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              id="company_name"
              type="text"
              placeholder="Your Company Pvt Ltd"
              className="pl-10 h-11"
              {...register('company_name')}
            />
          </div>
          {errors.company_name && (
            <p className="text-sm text-red-500 mt-1">{errors.company_name.message}</p>
          )}
        </div>

        {/* Full Name */}
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium text-neutral-700 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              id="full_name"
              type="text"
              placeholder="John Doe"
              className="pl-10 h-11"
              {...register('full_name')}
            />
          </div>
          {errors.full_name && (
            <p className="text-sm text-red-500 mt-1">{errors.full_name.message}</p>
          )}
        </div>

        {/* Email & Phone Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1.5">
              Work Email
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

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-neutral-700 mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <Input
                id="phone"
                type="tel"
                placeholder="9876543210"
                className="pl-10 h-11"
                {...register('phone')}
              />
            </div>
            {errors.phone && (
              <p className="text-sm text-red-500 mt-1">{errors.phone.message}</p>
            )}
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              className="pl-10 pr-10 h-11"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-red-500 mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirm_password" className="block text-sm font-medium text-neutral-700 mb-1.5">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              id="confirm_password"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm your password"
              className="pl-10 pr-10 h-11"
              {...register('confirm_password')}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.confirm_password && (
            <p className="text-sm text-red-500 mt-1">{errors.confirm_password.message}</p>
          )}
        </div>

        {/* Terms Checkbox */}
        <div className="flex items-start">
          <input
            id="accept_terms"
            type="checkbox"
            className="w-4 h-4 mt-0.5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            {...register('accept_terms')}
          />
          <label htmlFor="accept_terms" className="ml-2 text-sm text-neutral-600">
            I agree to the{' '}
            <Link href="/terms" className="text-primary-600 hover:text-primary-700 font-medium">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-primary-600 hover:text-primary-700 font-medium">
              Privacy Policy
            </Link>
          </label>
        </div>
        {errors.accept_terms && (
          <p className="text-sm text-red-500">{errors.accept_terms.message}</p>
        )}

        {/* Submit Button */}
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Creating account...
            </>
          ) : (
            'Create Account'
          )}
        </Button>
      </form>

      {/* Sign In Link */}
      <p className="mt-8 text-center text-neutral-600">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-primary-600 hover:text-primary-700">
          Sign in
        </Link>
      </p>
    </div>
  );
}