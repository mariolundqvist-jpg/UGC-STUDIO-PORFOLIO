'use client';

import { cn } from '@/lib/utils';

interface FieldProps {
  label?: string;
  labelAction?: React.ReactNode;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Field({ label, labelAction, hint, error, required, children, className }: FieldProps) {
  return (
    <div className={className}>
      {label && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label className="label !mb-0">
            {label}
            {required && <span className="ml-0.5 text-brand-600">*</span>}
          </label>
          {labelAction}
        </div>
      )}
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid, className, ...props }: InputProps) {
  return (
    <input
      className={cn('input', invalid && 'border-red-300 focus:border-red-500 focus:ring-red-500/20', className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid, className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn('input min-h-[110px] resize-y', invalid && 'border-red-300', className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ invalid, className, children, ...props }: SelectProps) {
  return (
    <select className={cn('input', invalid && 'border-red-300', className)} {...props}>
      {children}
    </select>
  );
}
