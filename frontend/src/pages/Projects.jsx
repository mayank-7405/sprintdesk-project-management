import { useState } from 'react'
import { useNavigate } from 'react-router'
import ProjectCard from '../components/ProjectCard'
import ProjectForm from '../components/ProjectForm'
import { EmptyState, ErrorMessage, Options, PageHeader, Spinner } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { PROJECT_STATUSES } from '../utils/constants'

export default function Projects() {
  const { data, error, reload } = useApi('/projects')
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const navigate = useNavigate()

  const shown = data?.filter(
    (p) => p.name.toLowerCase().includes(search.trim().toLowerCase()) && (!status || p.status === status),
  )

  return (
    <>
      <PageHeader title="Projects" subtitle="Projects you own or belong to.">
        <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
          + New project
        </button>
      </PageHeader>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input type="search" aria-label="Search projects" placeholder="Search projects" className="input sm:w-60" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Status" className="input sm:w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Status: all</option>
          <Options items={PROJECT_STATUSES} />
        </select>
      </div>

      <ErrorMessage message={error} onRetry={reload} />
      {!data && !error && <Spinner />}
      {data?.length === 0 && <EmptyState title="No projects yet">Create a project to start adding tasks and bugs.</EmptyState>}
      {data?.length > 0 && shown.length === 0 && <EmptyState title="Nothing matches">Try another search or status.</EmptyState>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown?.map((p) => (
          <ProjectCard key={p._id} project={p} />
        ))}
      </div>

      {creating && <ProjectForm onClose={() => setCreating(false)} onSaved={(p) => navigate(`/projects/${p._id}`)} />}
    </>
  )
}
