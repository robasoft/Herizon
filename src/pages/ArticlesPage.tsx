import { ARTICLES, USERS } from '../data'
import './ArticlesPage.css'

const postedAtFormat = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

function fullName(userId: number): string {
  const user = USERS.find((entry) => entry.id === userId)
  return user ? `${user.firstName} ${user.lastName}` : 'Unknown'
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function ArticlesPage() {
  return (
    <section className="page-section">
      <div className="container page-layout page-layout--single">
        <div>
          <h1>Articles</h1>
          {ARTICLES.length === 0 ? (
            <p className="muted">No articles have been added yet.</p>
          ) : (
            <ul className="item-list">
              {ARTICLES.map((article) => (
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
                    Posted by {fullName(article.postedBy)} on{' '}
                    <time dateTime={article.postedAt}>
                      {postedAtFormat.format(new Date(article.postedAt))}
                    </time>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
