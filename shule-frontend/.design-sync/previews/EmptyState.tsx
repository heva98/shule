import { EmptyState, Card, Icons } from 'shule-frontend'

const { FileText, Search } = Icons

export const WithAction = () => (
  <div className="p-4 w-[480px]">
    <Card>
      <EmptyState
        icon={FileText}
        title="No invoices yet"
        message="Generate invoices for Term 1 to start collecting fees."
        action={{ label: 'Generate invoices', onClick: () => {} }}
      />
    </Card>
  </div>
)

export const NoResults = () => (
  <div className="p-4 w-[480px]">
    <Card>
      <EmptyState icon={Search} title="No students match “Kisanga”" message="Check the spelling or search by admission number." />
    </Card>
  </div>
)

export const Default = () => (
  <div className="p-4 w-[480px]">
    <Card>
      <EmptyState />
    </Card>
  </div>
)
