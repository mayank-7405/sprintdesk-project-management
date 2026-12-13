import { useState } from 'react'
import IssueDetails from '../components/IssueDetails'
import IssueForm from '../components/IssueForm'
import { ConfirmModal } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { api } from '../services/api'

/** The view, create, edit and delete dialogs, shared by the list and Kanban pages. */
export function useIssueDialogs(type, onChanged, projectId) {
  const toast = useToast()
  const [dialog, setDialog] = useState(null) // { mode, item }
  const close = () => setDialog(null)

  const saved = () => {
    close()
    onChanged()
  }

  const remove = async () => {
    try {
      await api(`${type.endpoint}/${dialog.item._id}`, { method: 'DELETE' })
      toast('Deleted')
      saved()
    } catch (e) {
      toast(e.message, 'error')
      close()
    }
  }

  const { mode, item } = dialog ?? {}
  const element = (
    <>
      {mode === 'view' && (
        <IssueDetails
          type={type}
          item={item}
          onClose={close}
          onEdit={() => setDialog({ mode: 'edit', item })}
          onDelete={() => setDialog({ mode: 'delete', item })}
        />
      )}
      {(mode === 'create' || mode === 'edit') && (
        <IssueForm type={type} item={item} projectId={projectId} onClose={close} onSaved={saved} />
      )}
      {mode === 'delete' && (
        <ConfirmModal title={`Delete ${type.label}?`} message={`"${item.title}" will be removed permanently.`} onConfirm={remove} onClose={close} />
      )}
    </>
  )

  return {
    element,
    create: () => setDialog({ mode: 'create' }),
    view: (entry) => setDialog({ mode: 'view', item: entry }),
  }
}
