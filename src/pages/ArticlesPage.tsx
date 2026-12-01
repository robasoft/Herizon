import { useEffect, useState, type FormEvent } from 'react'
import {
  ApiError,
  createArticle,
  getArticles,
  getUsers,
  type Article,
  type FieldErrors,
  type NewArticleInput,
  type User,
} from '../api'
import './ArticlesPage.css'

const EMPTY_FORM: NewArticleInput = { name: '', url: '', postedBy: '' }

const postedAtFormat = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const fullName = (user?: User) => (user ? `${user.firstName} ${user.lastName}` : 'Unknown')

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [form, setForm] = useState<NewArticleInput>(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([getArticles(), getUsers()])
      .then(([loadedArticles, loadedUsers]) => {
        if (cancelled) return
        setArticles(loadedArticles)
        setUsers(loadedUsers)
        if (loadedUsers.length === 1) {
          setForm((current) => ({ ...current, postedBy: String(loadedUsers[0].id) }))
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Failed to load articles.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const update = (field: keyof NewArticleInput) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: '' }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setSubmitError('')
    setSuccessMessage('')
    try {
      const created = await createArticle(form)
      setArticles((current) => [created, ...current])
      setForm((current) => ({ ...EMPTY_FORM, postedBy: current.postedBy }))
      setFieldErrors({})
      setSuccessMessage(`"${created.name}" has been shared.`)
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.fieldErrors)
        setSubmitError(error.message)
      } else {
        setSubmitError('Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container page-layout">
        <div>
          <h1>Articles</h1>
          {loading && <p className="muted">Loading articles…</p>}
          {loadError && (
            <p className="alert alert-error" role="alert">
              {loadError}
            </p>
          )}
          {!loading && !loadError && articles.length === 0 && (
            <p className="muted">No articles yet — be the first to share one!</p>
          )}
          <ul className="item-list">
            {articles.map((article) => (
              <li key={article.id} className="card article-card">
                <h2>
                  <a href={article.url} target="_blank" rel="noopener noreferrer">
                    {article.name}
                  </a>
                </h2>
                <a
                  href={article.url}
                  className="article-url"
                  target="_blank"
                  rel="noopener noreferrer"
                  title={article.url}
                >
                  {hostname(article.url)} ↗
                </a>
                <p className="posted-by">
                  Posted by {fullName(users.find((user) => user.id === article.postedBy))} on{' '}
                  <time dateTime={article.postedAt}>
                    {postedAtFormat.format(new Date(article.postedAt))}
                  </time>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <aside id="share-article" className="card form-card">
          <h2>Share an article</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="article-name">Article name</label>
              <input
                id="article-name"
                value={form.name}
                onChange={(e) => update('name')(e.target.value)}
                aria-invalid={!!fieldErrors.name}
                required
              />
              {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
            </div>

            <div className="field">
              <label htmlFor="article-url">URL</label>
              <input
                id="article-url"
                type="url"
                inputMode="url"
                placeholder="https://"
                value={form.url}
                onChange={(e) => update('url')(e.target.value)}
                aria-invalid={!!fieldErrors.url}
                required
              />
              {fieldErrors.url && <p className="field-error">{fieldErrors.url}</p>}
            </div>

            <div className="field">
              <label htmlFor="article-posted-by">Posted by</label>
              <select
                id="article-posted-by"
                value={form.postedBy}
                onChange={(e) => update('postedBy')(e.target.value)}
                aria-invalid={!!fieldErrors.postedBy}
                required
              >
                <option value="">Select a user…</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {fullName(user)} ({user.email})
                  </option>
                ))}
              </select>
              {fieldErrors.postedBy && <p className="field-error">{fieldErrors.postedBy}</p>}
            </div>

            {submitError && (
              <p className="alert alert-error" role="alert">
                {submitError}
              </p>
            )}
            {successMessage && (
              <p className="alert alert-success" role="status">
                {successMessage}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Sharing…' : 'Share article'}
            </button>
          </form>
        </aside>
      </div>
    </section>
  )
}
