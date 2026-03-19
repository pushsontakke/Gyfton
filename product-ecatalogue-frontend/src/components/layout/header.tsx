'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  Loader2,
  LogOut,
  Settings,
  Package,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { authApi } from '@/lib/api';
import { toast } from 'sonner';

export function Header() {
  const router = useRouter();
  const [userDropdownOpen, setUserDropdownOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [userName, setUserName] = React.useState('');
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  
  // Ref for click-outside detection
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Check auth status on mount
  React.useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem('auth_token');
    if (token) {
      setIsLoggedIn(true);
      const storedUser = localStorage.getItem('user_name');
      if (storedUser) {
        setUserName(storedUser);
      } else {
        authApi.me().then((response) => {
          const name = response.data.full_name || response.data.email?.split('@')[0] || 'User';
          setUserName(name);
          localStorage.setItem('user_name', name);
        }).catch(() => {
          setUserName('User');
        });
      }
    }
  }, []);

  // Handle click outside to close dropdown
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };

    if (userDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userDropdownOpen]);

  // Handle logout
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authApi.logout();
    } catch (error) {
      // Continue with logout even if API fails
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_name');
      setIsLoggedIn(false);
      setUserName('');
      setUserDropdownOpen(false);
      setIsLoggingOut(false);
      toast.success('Logged out successfully');
      router.push('/');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-neutral-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="shrink-0">
            <div className="flex items-center gap-2">
              <Image
                src="/Gyfton-logo.svg"
                alt="Company logo"
                width={120}
                height={32}
                priority
                className="h-13 w-auto"
              />
            </div>
          </Link>

          {/* User Menu */}
          <div className="flex items-center">
            {mounted && isLoggedIn ? (
              <div
                ref={dropdownRef}
                className="relative"
              >
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-full bg-primary-50 hover:bg-primary-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
                    <span className="text-sm font-semibold text-white">
                      {userName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-neutral-700 max-w-[100px] truncate">
                    {userName}
                  </span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-neutral-500 transition-transform duration-200',
                      userDropdownOpen && 'rotate-180'
                    )}
                  />
                </button>

                {/* User Dropdown */}
                {userDropdownOpen && (
                  <div className="absolute top-full right-0 pt-2 z-50 animate-fade-in">
                    <div className="bg-white rounded-xl shadow-xl border border-neutral-200 py-2 min-w-[200px]">
                      {/* User Info */}
                      <div className="px-4 py-2 border-b border-neutral-100">
                        <p className="text-sm font-medium text-neutral-800 truncate">{userName}</p>
                        <p className="text-xs text-neutral-500">Logged in</p>
                      </div>

                      {/* Menu Items */}
                      <Link
                        href="/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                      >
                        <Package className="w-4 h-4" />
                        My Orders
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        Account Settings
                      </Link>

                      <div className="border-t border-neutral-100 my-2" />

                      {/* Logout */}
                      <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
                      >
                        {isLoggingOut ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <LogOut className="w-4 h-4" />
                        )}
                        {isLoggingOut ? 'Logging out...' : 'Logout'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login">
                <Button variant="default" size="default" className="rounded-full">
                  Login / Sign Up
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}