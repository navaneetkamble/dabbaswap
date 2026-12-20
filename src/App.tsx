import { useEffect, useMemo, useState } from 'react'
import { ListingCard } from './components/ListingCard'
import { ListingForm } from './components/ListingForm'
import { seedActivity, seedListings } from './data/seed'
import { load, relativeTime, save } from './lib/format'
import type { Activity, Diet, Listing, ListingDraft, ListingKind } from './types'

const APP_NAME = import.meta.env.VITE_APP_NAME || 'DabbaSwap'
const CAMPUS_NAME = import.meta.env.VITE_CAMPUS_NAME || 'Your Campus, Bengaluru'

const STORAGE_KEYS = {
  listings: 'dabbaswap:listings:v1',
  activity: 'dabbaswap:activity:v1',
  credits: 'dabbaswap:credits:v1',
  karma: 'dabbaswap:karma:v1',
}

type DietFilter = 'All' | Diet
type KindFilter = 'All' | ListingKind
type SortMode = 'expiring' | 'newest' | 'credits'

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export default function App() {
  const [listings, setListings] = useState<Listing[]>(() =>
    load(STORAGE_KEYS.listings, seedListings),
  )
  const [activity, setActivity] = useState<Activity[]>(() =>
    load(STORAGE_KEYS.activity, seedActivity),
  )
  const [credits, setCredits] = useState<number>(() =>
    load(STORAGE_KEYS.credits, 42),
  )
  const [karma, setKarma] = useState<number>(() => load(STORAGE_KEYS.karma, 35))
  const [showForm, setShowForm] = useState(false)
  const [toast, setToast] = useState('')
  const [search, setSearch] = useState('')
  const [diet, setDiet] = useState<DietFilter>('All')
  const [kind, setKind] = useState<KindFilter>('All')
  const [sort, setSort] = useState<SortMode>('expiring')
  const [onlyAvailable, setOnlyAvailable] = useState(true)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => save(STORAGE_KEYS.listings, listings), [listings])
  useEffect(() => save(STORAGE_KEYS.activity, activity), [activity])
  useEffect(() => save(STORAGE_KEYS.credits, credits), [credits])
  useEffect(() => save(STORAGE_KEYS.karma, karma), [karma])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const stats = useMemo(() => {
    const available = listings.filter(
      (listing) =>
        listing.status === 'available' &&
        new Date(listing.expiresAt).getTime() > now,
    )
    const rescued = listings.filter((listing) => listing.status === 'completed')
    const expiringSoon = available.filter(
      (listing) =>
        new Date(listing.expiresAt).getTime() - now <= 2 * 60 * 60 * 1000,
    )
    return {
      availableServings: available.reduce((sum, listing) => sum + listing.servings, 0),
      rescuedMeals: rescued.reduce((sum, listing) => sum + listing.servings, 0),
      expiringSoon: expiringSoon.length,
      wastePreventedKg: (
        rescued.reduce((sum, listing) => sum + listing.servings, 0) * 0.35
      ).toFixed(1),
    }
  }, [listings, now])

  const visibleListings = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = listings.filter((listing) => {
      const matchesSearch =
        !query ||
        [listing.title, listing.description, listing.owner, listing.location, listing.category]
          .join(' ')
          .toLowerCase()
          .includes(query)
      const matchesDiet = diet === 'All' || listing.diet === diet
      const matchesKind = kind === 'All' || listing.kind === kind
      const matchesAvailability =
        !onlyAvailable || listing.status === 'available' || listing.claimedBy === 'You'
      return matchesSearch && matchesDiet && matchesKind && matchesAvailability
    })

    return [...filtered].sort((a, b) => {
      if (sort === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
      if (sort === 'credits') return a.credits - b.credits
      return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime()
    })
  }, [diet, kind, listings, onlyAvailable, search, sort])

  const leaderboard = useMemo(() => {
    const scores = new Map<string, number>([
      ['Ananya', 86],
      ['Meera', 74],
      ['Imran', 63],
      ['Sara', 58],
      ['You', karma],
    ])
    return [...scores.entries()]
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score)
  }, [karma])

  function addActivity(message: string) {
    setActivity((current) =>
      [{ id: makeId('activity'), message, createdAt: new Date().toISOString() }, ...current].slice(0, 8),
    )
  }

  function handleAdd(draft: ListingDraft) {
    const listing: Listing = {
      id: makeId('listing'),
      title: draft.title,
      description: draft.description,
      owner: 'You',
      location: draft.location,
      category: draft.category,
      diet: draft.diet,
      kind: draft.kind,
      servings: draft.servings,
      credits: draft.credits,
      spiceLevel: draft.spiceLevel,
      allergens: draft.allergens
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + draft.expiresInHours * 3600000).toISOString(),
      status: 'available',
    }
    setListings((current) => [listing, ...current])
    setShowForm(false)
    setOnlyAvailable(true)
    addActivity(`You posted “${listing.title}” for ${listing.servings} serving(s).`)
    setToast('Your dabba is live. May it find a hungry neighbour quickly 🍱')
  }

  function handleClaim(listing: Listing) {
    if (listing.kind === 'Credits' && listing.credits > credits) {
      setToast('You do not have enough credits for that dabba yet.')
      return
    }
    if (listing.kind === 'Credits') setCredits((current) => current - listing.credits)
    setListings((current) =>
      current.map((item) =>
        item.id === listing.id
          ? { ...item, status: 'claimed', claimedBy: 'You' }
          : item,
      ),
    )
    addActivity(
      listing.kind === 'Swap'
        ? `You offered a swap for ${listing.owner}’s “${listing.title}”.`
        : `You claimed ${listing.owner}’s “${listing.title}”.`,
    )
    setToast(`Claimed! Pick it up from ${listing.location} before it expires.`)
  }

  function handleComplete(listing: Listing) {
    setListings((current) =>
      current.map((item) =>
        item.id === listing.id ? { ...item, status: 'completed' } : item,
      ),
    )
    setKarma((current) => current + 10)
    addActivity(`Pickup complete for “${listing.title}”. +10 karma.`)
    setToast('Meal rescued. That is one less dabba in the dustbin 🌱')
  }

  function handleCancelClaim(listing: Listing) {
    if (listing.kind === 'Credits') setCredits((current) => current + listing.credits)
    setListings((current) =>
      current.map((item) =>
        item.id === listing.id
          ? { ...item, status: 'available', claimedBy: undefined }
          : item,
      ),
    )
    addActivity(`You released your claim on “${listing.title}”.`)
    setToast('Claim cancelled and any credits were refunded.')
  }

  function handleDelete(listing: Listing) {
    setListings((current) => current.filter((item) => item.id !== listing.id))
    addActivity(`You removed your listing “${listing.title}”.`)
    setToast('Listing removed.')
  }

  function resetDemo() {
    setListings(seedListings)
    setActivity(seedActivity)
    setCredits(42)
    setKarma(35)
    setToast('Demo board reset with fresh dabbas.')
  }

  return (
    <div className="min-h-screen bg-[#fff7e8] font-sans text-stone-900">
      <header className="sticky top-0 z-40 border-b border-orange-900/10 bg-[#fff7e8]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-800 text-2xl shadow-lg shadow-emerald-900/20">
              🍱
            </span>
            <span>
              <span className="block text-xl font-black leading-none tracking-tight">
                {APP_NAME}
              </span>
              <span className="mt-1 block text-xs font-bold text-stone-500">
                {CAMPUS_NAME}
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-black text-stone-700 md:flex">
            <a className="transition hover:text-orange-700" href="#board">Live board</a>
            <a className="transition hover:text-orange-700" href="#how">How it works</a>
            <a className="transition hover:text-orange-700" href="#karma">Karma board</a>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-white px-3 py-2 text-sm font-black shadow-sm sm:block">
              🪙 {credits} credits
            </span>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="rounded-full bg-orange-600 px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-orange-600/25 transition hover:bg-orange-700"
            >
              + Post dabba
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange-300/30 blur-3xl" />
          <div aria-hidden="true" className="absolute -right-20 top-24 h-80 w-80 rounded-full bg-emerald-300/30 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:pb-20 lg:pt-20">
            <div>
              <p className="inline-flex rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-emerald-800 shadow-sm">
                No AI. Just hungry neighbours.
              </p>
              <h1 className="mt-6 max-w-3xl text-5xl font-black leading-[0.98] tracking-tight text-stone-950 sm:text-6xl lg:text-7xl">
                Your extra dabba is someone’s dinner.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600">
                Hostel and PG students post extra home food, untouched mess meals,
                snacks and sweets before they spoil. Claim it free, swap a meal,
                or spend fairness credits. Less waste, fewer skipped dinners.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="rounded-full bg-emerald-800 px-6 py-3.5 font-black text-white shadow-xl shadow-emerald-900/20 transition hover:bg-emerald-900"
                >
                  I have extra food
                </button>
                <a
                  href="#board"
                  className="rounded-full border border-stone-300 bg-white px-6 py-3.5 font-black text-stone-800 shadow-sm transition hover:bg-stone-50"
                >
                  I’m hungry →
                </a>
              </div>
              <p className="mt-5 text-sm font-semibold text-stone-500">
                Built for first-years who know the pain of a paid mess meal going untouched.
              </p>
            </div>

            <div className="grid content-start gap-4 sm:grid-cols-2">
              <StatCard label="Servings available now" value={stats.availableServings} icon="🍽️" />
              <StatCard label="Expiring within 2 hours" value={stats.expiringSoon} icon="⏰" />
              <StatCard label="Meals rescued" value={stats.rescuedMeals} icon="🌱" />
              <StatCard label="Food waste prevented" value={`${stats.wastePreventedKg} kg`} icon="♻️" />
              <div className="rounded-[2rem] bg-emerald-900 p-6 text-white shadow-2xl shadow-emerald-950/20 sm:col-span-2">
                <p className="text-sm font-black uppercase tracking-[0.18em] text-emerald-200">
                  Your fairness wallet
                </p>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-5xl font-black">{credits}</p>
                    <p className="mt-1 font-semibold text-emerald-100">credits available</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black">{karma} karma</p>
                    <p className="mt-1 font-semibold text-emerald-100">earned by rescuing food</p>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-6 text-emerald-100">
                  Credits stop one person from claiming everything. Share food,
                  complete pickups, and earn your way back to the front of the queue.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="board" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-700">
                Live rescue board
              </p>
              <h2 className="mt-2 text-4xl font-black tracking-tight">What needs a home?</h2>
              <p className="mt-2 max-w-2xl text-stone-600">
                Sorted by expiry by default, because a dosa waits for nobody.
              </p>
            </div>
            <button
              type="button"
              onClick={resetDemo}
              className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-black text-stone-700 transition hover:bg-stone-50"
            >
              Reset demo
            </button>
          </div>

          <div className="mt-7 grid gap-3 rounded-[2rem] border border-orange-900/10 bg-white p-4 shadow-sm md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
            <label className="space-y-1.5">
              <span className="text-xs font-black uppercase tracking-wider text-stone-500">Search</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="biryani, Block C, Ananya…"
                className="w-full rounded-2xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
              />
            </label>
            <FilterSelect label="Diet" value={diet} onChange={(value) => setDiet(value as DietFilter)} options={['All', 'Veg', 'Vegan', 'Egg', 'Non-veg']} />
            <FilterSelect label="Listing type" value={kind} onChange={(value) => setKind(value as KindFilter)} options={['All', 'Free', 'Swap', 'Credits']} />
            <FilterSelect
              label="Sort by"
              value={sort}
              onChange={(value) => setSort(value as SortMode)}
              options={[
                { value: 'expiring', label: 'Expiring first' },
                { value: 'newest', label: 'Newest first' },
                { value: 'credits', label: 'Lowest credits' },
              ]}
            />
            <label className="flex cursor-pointer items-center gap-2 self-end rounded-2xl bg-stone-100 px-4 py-3 text-sm font-black text-stone-700">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(event) => setOnlyAvailable(event.target.checked)}
                className="h-4 w-4 accent-emerald-800"
              />
              Available
            </label>
          </div>

          {visibleListings.length > 0 ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  creditsBalance={credits}
                  now={now}
                  onClaim={handleClaim}
                  onComplete={handleComplete}
                  onCancelClaim={handleCancelClaim}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="mt-7 rounded-[2rem] border border-dashed border-stone-300 bg-white/70 px-6 py-16 text-center">
              <p className="text-5xl" aria-hidden="true">🍽️</p>
              <h3 className="mt-4 text-2xl font-black">No dabbas match that craving</h3>
              <p className="mx-auto mt-2 max-w-md text-stone-600">
                Try clearing a filter, or post the extra food sitting in your room right now.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setDiet('All')
                  setKind('All')
                  setOnlyAvailable(false)
                }}
                className="mt-6 rounded-full bg-emerald-800 px-5 py-3 font-black text-white transition hover:bg-emerald-900"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section id="how" className="scroll-mt-24 bg-emerald-950 py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">
              The anti-food-waste loop
            </p>
            <h2 className="mt-3 max-w-3xl text-4xl font-black tracking-tight">
              Three steps between “extra food” and “thank you, bro.”
            </h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <Step number="01" title="Post the extra" text="Home food, a mess token you cannot use, bakery leftovers, sweets from home — add servings, allergens, pickup spot and expiry." />
              <Step number="02" title="Claim fairly" text="Free food is first-come. Swaps keep it mutual. Credits make sure frequent claimers also become frequent sharers." />
              <Step number="03" title="Pick up & earn karma" text="Confirm pickup, rescue the meal, and climb the karma board. The dustbin stays hungry instead of a student." />
            </div>
          </div>
        </section>

        <section id="karma" className="mx-auto grid max-w-7xl scroll-mt-24 gap-6 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-[2rem] border border-orange-900/10 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-700">Karma board</p>
            <h2 className="mt-2 text-3xl font-black">Campus food rescuers</h2>
            <ol className="mt-6 space-y-3">
              {leaderboard.map((person, index) => (
                <li
                  key={person.name}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 font-bold ${
                    person.name === 'You' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-800'
                  }`}
                >
                  <span>
                    <span className="mr-3 inline-grid h-8 w-8 place-items-center rounded-full bg-white/90 text-sm font-black text-stone-900">
                      {index + 1}
                    </span>
                    {person.name}
                  </span>
                  <span>{person.score} karma</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[2rem] border border-orange-900/10 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-700">Your activity</p>
            <h2 className="mt-2 text-3xl font-black">Recent rescues</h2>
            <ul className="mt-6 space-y-4">
              {activity.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-100">🍱</span>
                  <div>
                    <p className="font-semibold leading-6 text-stone-800">{item.message}</p>
                    <p className="text-xs font-bold text-stone-400">{relativeTime(item.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-orange-900/10 bg-white/60 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-sm font-semibold text-stone-600 sm:px-6 lg:px-8">
          <p>🍱 {APP_NAME} — built so extra food finds people, not dustbins.</p>
          <p>Demo data is stored only in your browser.</p>
        </div>
      </footer>

      {showForm && <ListingForm onAdd={handleAdd} onClose={() => setShowForm(false)} />}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-full bg-stone-950 px-5 py-3.5 text-center text-sm font-black text-white shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="rounded-[2rem] border border-orange-900/10 bg-white p-6 shadow-sm">
      <p className="text-3xl" aria-hidden="true">{icon}</p>
      <p className="mt-4 text-4xl font-black tracking-tight">{value}</p>
      <p className="mt-1 text-sm font-bold text-stone-500">{label}</p>
    </div>
  )
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <article className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <p className="text-sm font-black tracking-[0.25em] text-orange-300">{number}</p>
      <h3 className="mt-4 text-2xl font-black">{title}</h3>
      <p className="mt-3 leading-7 text-emerald-50/80">{text}</p>
    </article>
  )
}

interface FilterOption {
  value: string
  label: string
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: Array<string | FilterOption>
}) {
  return (
    <label className="space-y-1.5">
      <span className="text-xs font-black uppercase tracking-wider text-stone-500">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-semibold outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
      >
        {options.map((option) => {
          const normalized = typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={normalized.value} value={normalized.value}>
              {normalized.label}
            </option>
          )
          })}
      </select>
    </label>
  )
}
