import { type ButtonHTMLAttributes, type AnchorHTMLAttributes, type ReactNode } from 'react';

type BaseProps = {
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'outline' | 'ghost' | 'subtle';
  className?: string;
};

type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: never;
};

type AnchorProps = BaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  type?: never;
};

type SecondaryButtonProps = ButtonProps | AnchorProps;

export default function SecondaryButton({
  children,
  size = 'md',
  variant = 'outline',
  href,
  className = '',
  type = 'button',
  ...props
}: SecondaryButtonProps) {
  const sizeClasses = {
    'sm': 'px-3 py-1.5 text-sm',
    'md': 'px-4 py-2 text-base',
    'lg': 'px-6 py-3 text-lg'
  };

  const variantClasses = {
    'outline': 'border border-(--color-border) dark:border-(--color-dark-border-strong) bg-transparent hover:bg-(--color-bg-muted) dark:hover:bg-(--color-dark-surface-elevated)/60 text-(--color-text-secondary) dark:text-(--color-dark-text-secondary)',
    'ghost': 'border-0 bg-transparent hover:bg-(--color-bg-muted) dark:hover:bg-(--color-dark-surface-elevated)/60 text-(--color-text-secondary) dark:text-(--color-dark-text-secondary)',
    'subtle': 'border-0 bg-(--color-bg-muted) dark:bg-(--color-dark-surface-elevated)/50 hover:bg-(--color-border) dark:hover:bg-(--color-dark-border)/60 text-(--color-text-secondary) dark:text-(--color-dark-text-secondary)'
  };

  const baseClasses = "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-200 focus-ring cursor-pointer active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

  const classes = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type as 'button' | 'submit' | 'reset'}
      className={classes}
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}
