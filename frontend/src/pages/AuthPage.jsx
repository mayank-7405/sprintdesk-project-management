import { Link } from 'react-router'
import { Field, Form } from '../components/ui'
import { useAuth } from '../context/AuthContext'

/** Login and register share one layout; `mode` picks the fields. */
export default function AuthPage({ mode }) {
  const { login, register } = useAuth()
  const isRegister = mode === 'register'

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-center bg-slate-900 p-12 text-white lg:flex">
        <p className="text-lg font-bold text-indigo-300">SprintDesk</p>
        <h1 className="mt-4 max-w-md text-4xl font-semibold tracking-tight">Plan the work. Track the bugs. Ship together.</h1>
        <ul className="mt-6 space-y-2 text-slate-300">
          <li>Projects with members, deadlines and progress</li>
          <li>Tasks on a Kanban board with comments</li>
          <li>Bug tracking by severity and status</li>
        </ul>
      </section>
      <main className="grid place-items-center p-6">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="mt-1 mb-6 text-sm text-slate-500">
            {isRegister ? 'Start managing your team in SprintDesk.' : 'Log in to SprintDesk.'}
          </p>
          <Form key={mode} onSubmit={isRegister ? register : login} submitLabel={isRegister ? 'Create account' : 'Log in'}>
            {isRegister && (
              <Field label="Name">
                <input name="name" className="input" required minLength={2} maxLength={60} autoComplete="name" />
              </Field>
            )}
            <Field label="Email">
              <input type="email" name="email" className="input" required autoComplete="email" />
            </Field>
            <Field label="Password">
              <input
                type="password"
                name="password"
                className="input"
                required
                minLength={isRegister ? 8 : 1}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
            </Field>
            {isRegister && <p className="text-xs text-slate-500">At least 8 characters, with a letter and a number.</p>}
          </Form>
          <p className="mt-4 text-center text-sm text-slate-600">
            {isRegister ? 'Already have an account?' : 'New to SprintDesk?'}{' '}
            <Link className="btn-link" to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
