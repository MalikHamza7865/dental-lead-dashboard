export default function LoadingSkeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-white/10 bg-gradient-to-r from-white/5 via-white/15 to-white/5 ${className}`}
    />
  );
}

