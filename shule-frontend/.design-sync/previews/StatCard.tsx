import { StatCard, Icons } from 'shule-frontend'

const { GraduationCap, Users, BookOpen, Clock, AlertTriangle, Bus } = Icons

export const Colors = () => (
  <div className="grid grid-cols-3 gap-4 p-4 w-[760px]">
    <StatCard title="Students" value="1,248" icon={GraduationCap} color="bg-primary" />
    <StatCard title="Teaching staff" value="64" icon={Users} color="bg-secondary" />
    <StatCard title="Subjects" value="23" icon={BookOpen} color="bg-purple" />
    <StatCard title="Pending leave" value="4" icon={Clock} color="bg-accent" />
    <StatCard title="Transport routes" value="7" icon={Bus} color="bg-success" />
    <StatCard title="Defaulters" value="143" icon={AlertTriangle} color="bg-danger" />
  </div>
)

export const WithSubtitle = () => (
  <div className="p-4 w-[300px]">
    <StatCard title="Students" value="1,248" icon={GraduationCap} subtitle="Nursery to Form 6, 38 classes" />
  </div>
)
