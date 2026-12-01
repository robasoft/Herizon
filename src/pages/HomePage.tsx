import logo from '../logo.png'

export function HomePage() {
  return (
    <section className="hero">
      <div className="container hero-inner">
        <img src={logo} alt="Herizon — Share, Learn, Connect, Rise" className="hero-logo" />
        <div className="hero-copy">
          <h1>
            Where every horizon is <em>hers</em> to reach.
          </h1>
        </div>
      </div>
    </section>
  )
}
