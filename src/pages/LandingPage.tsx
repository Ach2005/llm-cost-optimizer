
import { Link } from 'react-router-dom'

const features = [
  {
    number: '01',
    title: 'Understand your spending',
    description:
      'Break down your LLM usage by model, request volume, input tokens and output tokens.',
  },
  {
    number: '02',
    title: 'Find smarter models',
    description:
      'Compare model alternatives against your quality requirements instead of choosing models by price alone.',
  },
  {
    number: '03',
    title: 'Optimize intelligently',
    description:
      'Evaluate caching, batch processing, model routing and committed capacity to identify potential savings.',
  },
]

const steps = [
  {
    number: '01',
    title: 'Describe your workload',
    description:
      'Enter your application details manually or describe your LLM usage in plain English.',
  },
  {
    number: '02',
    title: 'Analyze the costs',
    description:
      'Meterline evaluates token usage, model pricing and optimization opportunities.',
  },
  {
    number: '03',
    title: 'Explore savings',
    description:
      'Review the cost breakdown, compare alternatives and understand where savings may come from.',
  },
]

function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* Navigation */}
      <nav className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400 text-lg font-black text-slate-950">
              M
            </span>
            <span className="text-xl font-bold tracking-tight">
              meterline<span className="text-cyan-400">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How it works
            </a>
            <a href="#about" className="transition hover:text-white">
              About
            </a>
          </div>

          <Link
            to="/optimizer"
            className="rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Get started <span aria-hidden="true">→</span>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[550px] w-[850px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[130px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:py-32">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs font-medium text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              Smarter LLM cost management
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
              Your AI shouldn't cost a{' '}
              <span className="text-cyan-400">fortune.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              Understand your LLM spending. Discover more cost-efficient
              models. Find opportunities to optimize your AI workloads
              without compromising the quality you need.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/optimizer"
                className="rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                Optimize your costs <span aria-hidden="true">→</span>
              </Link>

              <a
                href="#how-it-works"
                className="rounded-xl border border-slate-700 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-white/5"
              >
                See how it works
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs text-slate-500">
              <span>✓ Workload-based analysis</span>
              <span>✓ Multiple model providers</span>
              <span>✓ Transparent assumptions</span>
            </div>
          </div>

          {/* Product preview */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-cyan-400/10 blur-3xl" />

            <div className="relative rounded-2xl border border-slate-700/80 bg-slate-900 p-5 shadow-2xl shadow-black/30 sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                <div>
                  <p className="text-sm font-semibold">Optimization overview</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Illustrative product preview
                  </p>
                </div>
                <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
                  Preview
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs text-slate-500">Current monthly cost</p>
                  <p className="mt-3 text-2xl font-bold">$2,450</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Example workload
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">
                  <p className="text-xs text-slate-400">Optimized estimate</p>
                  <p className="mt-3 text-2xl font-bold text-cyan-300">
                    $1,620
                  </p>
                  <p className="mt-1 text-xs text-cyan-400">
                    Illustrative only
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-5">
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-sm font-semibold">Potential cost levers</p>
                  <span className="text-xs text-slate-500">Example</span>
                </div>

                {[
                  { label: 'Model selection', width: '75%' },
                  { label: 'Prompt caching', width: '55%' },
                  { label: 'Batch processing', width: '38%' },
                  { label: 'Model routing', width: '62%' },
                ].map((item) => (
                  <div key={item.label} className="mb-5 last:mb-0">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-slate-400">{item.label}</span>
                      <span className="text-slate-500">Opportunity</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{ width: item.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-center text-xs leading-5 text-slate-500">
                Illustrative figures only. Actual savings depend on your
                workload, provider pricing and optimization eligibility.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Provider coverage */}
      <section className="border-y border-white/10 bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Designed for multi-provider LLM workloads
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 text-sm font-semibold text-slate-400 sm:text-base">
            <span>OpenAI</span>
            <span>Anthropic</span>
            <span>Google Gemini</span>
            <span>Mistral</span>
            <span>DeepSeek</span>
            <span>Groq</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-28">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Why Meterline
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            More control over your AI spending.
          </h2>
          <p className="mt-5 leading-7 text-slate-400">
            Choosing an LLM is not just about finding the cheapest model.
            It's about finding the right balance between cost, performance
            and your application's requirements.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-7 transition hover:-translate-y-1 hover:border-cyan-400/40"
            >
              <span className="text-sm font-bold text-cyan-400">
                {feature.number}
              </span>
              <h3 className="mt-8 text-xl font-semibold">
                {feature.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-slate-400">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="border-y border-white/10 bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
              The process
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              From workload to opportunity.
            </h2>
            <p className="mt-5 leading-7 text-slate-400">
              A straightforward way to understand where your LLM budget
              goes and what you can improve.
            </p>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <article key={step.number} className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 font-bold text-cyan-300">
                  {step.number}
                </div>
                <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {step.description}
                </p>
                {index !== steps.length - 1 && (
                  <div className="absolute right-0 top-6 hidden h-px w-16 bg-slate-700 lg:block xl:w-28" />
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-8 sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
              Built for better decisions
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Don't guess where your AI budget goes.
            </h2>
            <p className="mt-5 leading-7 text-slate-400">
              Make your workload assumptions visible, understand the
              trade-offs and evaluate cost-saving opportunities with
              transparent calculations.
            </p>
          </div>

          <Link
            to="/optimizer"
            className="mt-8 inline-flex shrink-0 items-center justify-center rounded-xl bg-cyan-400 px-6 py-4 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 lg:mt-0"
          >
            Analyze your workload <span className="ml-2" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="text-lg font-bold tracking-tight">
            meterline<span className="text-cyan-400">.</span>
          </Link>

          <p className="text-xs text-slate-500">
            Understand your LLM costs. Make more informed decisions.
          </p>

          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} Meterline
          </p>
        </div>
      </footer>
    </main>
  )
}

export default LandingPage
