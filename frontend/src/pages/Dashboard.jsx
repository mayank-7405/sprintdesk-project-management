import { Link } from 'react-router'
import ActivityList from '../components/ActivityList'
import { EmptyState, ErrorMessage, PageHeader, ProgressBar, Spinner } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'

export default function Dashboard() {
  const { user } = useAuth()
  const { data, error, reload } = useApi('/dashboard')

  if (!data) return error ? <ErrorMessage message={error} onRetry={reload} /> : <Spinner />

  const { tasks } = data
  const stats = [
    ['Projects', data.totalProjects, '/projects'],
    ['Total tasks', tasks.total, '/tasks'],
    ['Pending', tasks.pending, '/tasks'],
    ['In progress', tasks.inProgress, '/board'],
    ['Completed', tasks.completed, '/board'],
    ['Overdue', tasks.overdue, '/tasks', tasks.overdue > 0],
    ['Open bugs', data.openBugs, '/bugs'],
    ['Completion', `${tasks.total ? Math.round((tasks.completed / tasks.total) * 100) : 0}%`, '/board'],
  ]

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Hello, ${user.name}. Here is where things stand.`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, to, alert]) => (
          <Link key={label} to={to} className="card p-4 hover:shadow-md">
            <p className="text-sm text-slate-500">{label}</p>
            <p className={`mt-1 text-3xl font-semibold ${alert ? 'text-red-600' : ''}`}>{value}</p>
          </Link>
        ))}
      </div>

      {data.totalProjects === 0 ? (
        <div className="mt-6">
          <EmptyState title="No projects yet" action={<Link to="/projects" className="btn-primary">Create your first project</Link>}>
            Progress and activity appear here once you have a project.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="card p-5">
            <h2 className="mb-4 font-semibold">Project progress</h2>
            <ul className="space-y-4">
              {data.projects.map((p) => (
                <li key={p._id}>
                  <Link to={`/projects/${p._id}`} className="mb-1 block truncate text-sm font-medium hover:text-brand-700">
                    {p.name}
                  </Link>
                  <ProgressBar value={p.progress} />
                </li>
              ))}
            </ul>
          </section>
          <section className="card p-5">
            <h2 className="mb-4 font-semibold">Recent activity</h2>
            <ActivityList items={data.activity} />
          </section>
        </div>
      )}
    </>
  )
}
