import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@minza/shared';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ' +
    'disabled:pointer-events-none disabled:opacity-50 ' +
    'touch-manipulation ' +
    'btn',
  {
    variants: {
      variant: {
        default: 'btn--primary',
        primary: 'btn--primary',
        secondary: 'btn--secondary',
        outline: 'btn--outline',
        ghost: 'btn--ghost',
        destructive: 'btn--destructive',
        link: 'btn--ghost text-primary underline-offset-4 hover:underline px-0',
        success: 'bg-success text-success-foreground shadow-sm hover:bg-success-hover',
        // Gradient CTA
        gradient: 'btn--gradient text-white',
        // Accessible on a dark/gradient surface
        onDark:
          'btn--outline border-white/40 bg-white/10 text-white hover:border-white/60 hover:bg-white/20 hover:text-white',
      },
      size: {
        default: 'h-11 px-4 min-w-[44px]',
        sm: 'h-10 rounded-md px-3 text-sm min-w-[40px]',
        lg: 'h-12 rounded-lg px-6 text-base min-w-[48px]',
        xl: 'btn--xl h-[54px] rounded-lg px-8 text-lg min-w-[52px]',
        icon: 'h-11 w-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  arrow?: boolean; // Adds arrow indicator that nudges on hover
}

const Spinner = () => (
  <svg
    className="mr-2 h-4 w-4 shrink-0 animate-spin"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const Arrow = () => (
  <svg className="m-arrow ml-1 shrink-0" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, loading = false, arrow = false, children, disabled, ...props },
    ref
  ) => {
    const isDisabled = disabled || loading;
    const classes = cn(buttonVariants({ variant, size, className }));

    /**
     * Radix Slot merges props onto its single child element, so it only accepts
     * one child. With `asChild` we therefore append the spinner/arrow inside the
     * child's own content instead of adding a second sibling.
     */
    if (asChild) {
      if (!isValidElement(children)) {
        throw new Error('<Button asChild> expects a single React element child.');
      }
      const child = Children.only(children) as ReactElement<{ children?: ReactNode }>;
      const inner = (
        <>
          {loading && <Spinner />}
          {child.props.children}
          {arrow && <Arrow />}
        </>
      );
      return (
        <Slot
          className={classes}
          ref={ref}
          aria-busy={loading}
          aria-disabled={isDisabled}
          {...props}
        >
          {cloneElement(child, undefined, inner)}
        </Slot>
      );
    }

    return (
      <button
        className={classes}
        ref={ref}
        disabled={isDisabled}
        type="button"
        aria-busy={loading}
        aria-disabled={isDisabled}
        {...props}
      >
        {loading && <Spinner />}
        {children}
        {arrow && <Arrow />}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
