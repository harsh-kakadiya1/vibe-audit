'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle, Info, X, Lock } from 'lucide-react';

interface AlertOptions {
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  ctaText?: string;
  onConfirm?: () => void;
}

interface NotificationContextType {
  showAlert: (options: AlertOptions) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [alertConfig, setAlertConfig] = useState<AlertOptions | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  const showAlert = (config: AlertOptions) => {
    setAlertConfig(config);
    setIsOpen(true);
    setIsAnimatingOut(false);
  };

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      setIsOpen(false);
      setAlertConfig(null);
      if (alertConfig?.onConfirm) {
        alertConfig.onConfirm();
      }
    }, 200); // match animation duration
  };

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const getIcon = (type?: 'info' | 'success' | 'warning' | 'error') => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-6 w-6 text-emerald-400" />;
      case 'error':
        return <ShieldAlert className="h-6 w-6 text-red-500" />;
      case 'warning':
        return <Lock className="h-6 w-6 text-amber-500" />;
      case 'info':
      default:
        return <Info className="h-6 w-6 text-blue-400" />;
    }
  };

  const getTypeStyles = (type?: 'info' | 'success' | 'warning' | 'error') => {
    switch (type) {
      case 'success':
        return {
          glow: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30',
          iconBg: 'bg-emerald-500/10 border-emerald-500/20',
          btnBg: 'bg-emerald-500 hover:bg-emerald-600 text-black',
        };
      case 'error':
        return {
          glow: 'from-red-500/20 to-orange-500/20 border-red-500/30',
          iconBg: 'bg-red-500/10 border-red-500/20',
          btnBg: 'bg-red-500 hover:bg-red-600 text-white',
        };
      case 'warning':
        return {
          glow: 'from-amber-500/20 to-yellow-500/20 border-amber-500/30',
          iconBg: 'bg-amber-500/10 border-amber-500/20',
          btnBg: 'bg-amber-500 hover:bg-amber-600 text-black',
        };
      case 'info':
      default:
        return {
          glow: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30',
          iconBg: 'bg-blue-500/10 border-blue-500/20',
          btnBg: 'bg-blue-500 hover:bg-blue-600 text-black',
        };
    }
  };

  const styles = alertConfig ? getTypeStyles(alertConfig.type) : null;

  return (
    <NotificationContext.Provider value={{ showAlert }}>
      {children}
      {isOpen && alertConfig && styles && (
        <div 
          className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-all duration-200 ${
            isAnimatingOut ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* Overlay backdrop */}
          <div 
            onClick={handleClose}
            className="absolute inset-0 bg-[#000000]/70 backdrop-blur-md cursor-pointer animate-fade-in"
          />

          {/* Modal Container */}
          <div 
            className={`relative w-full max-w-sm bg-[#0e1012] border ${styles.glow.split(' ')[2] || 'border-gray-800'} rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center transform transition-all duration-200 overflow-hidden ${
              isAnimatingOut ? 'scale-95 opacity-0' : 'scale-100 opacity-100 animate-popup-enter'
            }`}
            style={{
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}
          >
            {/* Ambient Background Glow */}
            <div className={`absolute -inset-10 bg-gradient-to-tr ${styles.glow.split(' ').slice(0, 2).join(' ')} filter blur-2xl opacity-10 pointer-events-none`} />

            {/* Close Button */}
            <button 
              onClick={handleClose}
              className="absolute top-4 right-4 p-1.5 rounded-full border border-gray-800/80 bg-gray-950 text-gray-500 hover:text-white transition cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            {/* Icon Header */}
            <div className={`h-12 w-12 rounded-full flex items-center justify-center border ${styles.iconBg} mb-4 mt-2 relative`}>
              {getIcon(alertConfig.type)}
            </div>

            {/* Title */}
            <h3 className="text-base font-bold text-white tracking-tight mb-2">
              {alertConfig.title}
            </h3>

            {/* Message Description */}
            <p className="text-xs text-gray-400 leading-relaxed mb-6 max-w-xs">
              {alertConfig.message}
            </p>

            {/* CTA / Action Button */}
            <button
              onClick={handleClose}
              className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-lg shadow-black/25 ${styles.btnBg}`}
            >
              {alertConfig.ctaText || 'Acknowledge'}
            </button>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
