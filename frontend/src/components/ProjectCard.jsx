import { Link } from 'react-router'
import { PROJECT_STATUSES } from '../utils/constants'
import { formatDate } from '../utils/format'
import { Badge, ProgressBar } from './ui'

export default function ProjectCard({ project }) {
  return (
    <Link to={`/projects/${project._id}`} className="card block p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 truncate font-semibold">{project.name}</h2>
        <Badge value={project.status} labels={PROJECT_STATUSES} />
      </div>
      <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">{project.description || 'No description.'}</p>
      <div className="mt-4">
        <ProgressBar value={project.progress} />
      </div>
      <p className="mt-3 flex justify-between text-xs text-slate-500">
        <span>
          {project.completedCount}/{project.taskCount} tasks · {project.members.length} members
        </span>
        <span>{formatDate(project.deadline)}</span>
      </p>
    </Link>
  )
}
