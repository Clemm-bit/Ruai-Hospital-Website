
import { useEffect, useState } from 'react'
import { apiGet } from '../utils/servicesHelper'

function PublicNews() {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadNews = async () => {
      try {
        const response = await apiGet('/news/')
        const records = Array.isArray(response)
          ? response
          : response.results || []

        const published = records
          .filter(item => item.status === 'published')
          .sort(
            (a, b) =>
              new Date(b.published_at || b.created_at) -
              new Date(a.published_at || a.created_at)
          )

        setNews(published.slice(0, 3))
      } catch (err) {
        setError('Announcements are temporarily unavailable.')
      } finally {
        setLoading(false)
      }
    }

    loadNews()
  }, [])

  return (
    <section className="home-layer public-news-section">
      <div className="layer-container">
        <div className="layer-header">
          <h2>News & Announcements</h2>
          <p>Stay informed about the latest updates from Ruai Family Hospital.</p>
        </div>

        {loading && <p className="public-news-message">Loading announcements...</p>}

        {!loading && error && (
          <p className="public-news-message">{error}</p>
        )}

        {!loading && !error && news.length === 0 && (
          <p className="public-news-message">
            There are no announcements at the moment. Please check again soon.
          </p>
        )}

        {!loading && !error && news.length > 0 && (
          <div className="public-news-grid">
            {news.map(item => (
              <article className="public-news-card" key={item.news_id}>
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt=""
                    className="public-news-image"
                  />
                )}

                <div className="public-news-content">
                  <span className="public-news-date">
                    {item.published_at
                      ? new Date(item.published_at).toLocaleDateString('en-KE', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : 'Announcement'}
                  </span>

                  <h3>{item.title}</h3>
                  <p>{item.content}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default PublicNews
