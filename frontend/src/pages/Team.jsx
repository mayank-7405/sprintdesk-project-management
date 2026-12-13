import { Link } from 'react-router'
import { EmptyState, ErrorMessage, PageHeader, Spinner } from '../components/ui'
import { useApi } from '../hooks/useApi'

export default function Team() {
  const { data, error, reload } = useApi('/team')

  return (
    <>
      <PageHeader title="Team" subtitle="People who share a project with you. Add members from a project's Members tab." />
      <ErrorMessage message={error} onRetry={reload} />
      {!data && !error && <Spinner />}
      {data?.length === 0 && (
        <EmptyState title="No team yet" action={<Link to="/projects" className="btn-primary">Go to projects</Link>}>
          Create a project, then add people by email.
        </EmptyState>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data?.map((person) => (
          <article key={person._id} className="card p-5">
            <h2 className="truncate font-semibold">{person.name}</h2>
            <p className="truncate text-sm text-slate-500">{person.email}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {person.projects.map((p) => (
                <li key={p._id}>
                  <Link to={`/projects/${p._id}`} className="inline-block rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                    {p.name}{p.isOwner && ' (owner)'}
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  )
}
