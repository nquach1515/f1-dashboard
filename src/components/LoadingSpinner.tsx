export default function LoadingSpinner({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-f1-light-gray border-t-f1-red rounded-full animate-spin" />
      <p className="mt-4 text-f1-muted text-sm">{message}</p>
    </div>
  )
}
