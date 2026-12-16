import { Skeleton, Card } from 'shule-frontend'

export const ProfilePlaceholder = () => (
  <div className="p-4 w-[360px]">
    <Card>
      <div className="flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="mt-5 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </Card>
  </div>
)

export const Shapes = () => (
  <div className="flex items-center gap-4 p-4">
    <Skeleton className="h-4 w-32" />
    <Skeleton className="h-10 w-10 rounded-full" />
    <Skeleton className="h-16 w-24 rounded-lg" />
  </div>
)
