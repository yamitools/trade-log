import { cn } from '@/lib/utils';

function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-9 w-full rounded border border-gray-700 bg-black px-3 text-sm',
        'placeholder:text-gray-500 focus:border-gray-500 focus:outline-none',
        className,
      )}
      {...props}
    />
  );
}

function Select({ className, ...props }: React.ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-9 w-full rounded border border-gray-700 bg-black px-2 text-sm',
        'focus:border-gray-500 focus:outline-none',
        className,
      )}
      {...props}
    />
  );
}

export { Input, Select };
