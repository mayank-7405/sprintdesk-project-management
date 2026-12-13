import IssueBoard from '../components/IssueBoard'
import { PageHeader } from '../components/ui'
import { ISSUE_TYPES } from '../utils/constants'

const HEADINGS = {
  task: ['Tasks', 'Work across all your projects.'],
  bug: ['Bugs', 'Report, assign and resolve issues.'],
}

export default function Issues({ kind }) {
  const [title, subtitle] = HEADINGS[kind]
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <IssueBoard key={kind} type={ISSUE_TYPES[kind]} />
    </>
  )
}
