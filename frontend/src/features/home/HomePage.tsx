import AuthPage from "../auth/AuthPage";
import plannedFeatures from "./data/mock";
import { useNavigate } from 'react-router';

export default function Home() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-xl font-bold tracking-tight">TravelMate AI</span>
        <a onClick={(e) => { e.preventDefault(); navigate('/chat'); }} className="rounded-lg border border-sky-300/40 px-4 py-2 text-sm font-medium text-sky-200 hover:bg-sky-300/10">
          Open chat preview
        </a>
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-10">
        <div className="grid items-start gap-12 lg:grid-cols-2">
        <div className="lg:pt-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-300">
          Your travel planning workspace
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Plan your next trip with TravelMate AI
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
          A foundation for an AI-powered travel assistant that brings your travel
          plans together.
        </p>
        </div>
        <AuthPage />
        </div>
        <section className="mt-16" aria-labelledby="planned-features">
          <h2 id="planned-features" className="text-2xl font-semibold">Coming later</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {plannedFeatures.map((feature) => (
              <article key={feature.title} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-300">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}