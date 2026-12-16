import { ShulePreviewProvider, AppLayout, Routes, Route, Card, EmptyState, Button, Icons } from 'shule-frontend'

const { GraduationCap, Plus } = Icons

// A different route + role than the AppLayout card: the provider's `path` sets
// the title and active nav item, `role` filters the sidebar.
export const StudentsPageAsClassTeacher = () => (
  <ShulePreviewProvider path="/students" role="CLASS_TEACHER" fullName="Peter Mollel">
    <div className="w-[1240px] h-[640px] overflow-hidden [&>div]:!h-full">
      <Routes>
        <Route element={<AppLayout />}>
          <Route
            path="/students"
            element={
              <Card>
                <EmptyState
                  icon={GraduationCap}
                  title="No students in Form 1C yet"
                  message="Admit students or move them into this stream."
                  action={{ label: 'Admit student', onClick: () => {} }}
                />
              </Card>
            }
          />
        </Route>
      </Routes>
    </div>
  </ShulePreviewProvider>
)
