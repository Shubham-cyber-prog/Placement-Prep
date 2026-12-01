type LoaderProps = {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
};

const sizes = {
  sm: { ring: 'h-8 w-8', bar: 'h-1 w-40', text: 'text-sm' },
  md: { ring: 'h-12 w-12', bar: 'h-1.5 w-56', text: 'text-base' },
  lg: { ring: 'h-16 w-16', bar: 'h-2 w-64', text: 'text-lg' },
};

export default function Loader({ message = 'Loading...', size = 'md' }: LoaderProps) {
  const s = sizes[size];

  return (
    <div className="flex flex-col items-center justify-center py-10" role="status" aria-live="polite">
      <div className="relative flex items-center justify-center mb-5">
        <div className={`absolute ${s.ring} rounded-full border-4 border-blue-200`} />
        <div
          className={`absolute ${s.ring} rounded-full border-4 border-blue-600 border-t-transparent border-r-transparent animate-spin`}
        />
        <div
          className={`${s.ring} scale-[0.55] rounded-full border-4 border-cyan-500 border-b-transparent border-l-transparent`}
          style={{ animation: 'spin 1.6s linear infinite reverse' }}
        />
      </div>

      <div className={`${s.bar} overflow-hidden rounded-full bg-gray-200`}>
        <div
          className={`${s.bar} rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600`}
          style={{
            animation: 'loader-slide 1.4s ease-in-out infinite',
            backgroundSize: '200% 100%',
          }}
        />
      </div>

      <p className={`mt-4 font-medium text-gray-600 ${s.text}`}>{message}</p>

      <style>{`
        @keyframes loader-slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
