import { useState, type FormEvent } from 'react'
import type { Category, Diet, ListingDraft, ListingKind } from '../types'

interface Props {
  onAdd: (draft: ListingDraft) => void
  onClose: () => void
}

const categories: Category[] = [
  'Home food',
  'Mess extra',
  'Breakfast',
  'Snacks',
  'Sweets',
]
const diets: Diet[] = ['Veg', 'Vegan', 'Egg', 'Non-veg']
const kinds: ListingKind[] = ['Free', 'Swap', 'Credits']

const inputClass =
  'w-full rounded-2xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10'
const labelClass = 'text-sm font-black text-stone-800'

export function ListingForm({ onAdd, onClose }: Props) {
  const [draft, setDraft] = useState<ListingDraft>({
    title: '',
    description: '',
    location: '',
    category: 'Home food',
    diet: 'Veg',
    kind: 'Free',
    servings: 1,
    credits: 0,
    spiceLevel: 1,
    allergens: '',
    expiresInHours: 4,
  })
  const [error, setError] = useState('')

  const update = <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))

  function submit(event: FormEvent) {
    event.preventDefault()

    if (draft.title.trim().length < 3) {
      setError('Give your dabba a clear title (at least 3 characters).')
      return
    }
    if (draft.description.trim().length < 12) {
      setError('Add a short description so hungry neighbours know what to expect.')
      return
    }
    if (!draft.location.trim()) {
      setError('Tell people where to pick it up.')
      return
    }
    if (draft.servings < 1 || draft.servings > 20) {
      setError('Servings must be between 1 and 20.')
      return
    }
    if (draft.kind === 'Credits' && (draft.credits < 1 || draft.credits > 50)) {
      setError('Credit listings must cost between 1 and 50 credits.')
      return
    }
    if (draft.expiresInHours < 1 || draft.expiresInHours > 24) {
      setError('Food listings can stay live for 1 to 24 hours.')
      return
    }

    onAdd({
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
      location: draft.location.trim(),
      credits: draft.kind === 'Credits' ? draft.credits : 0,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-listing-title"
    >
      <form
        onSubmit={submit}
        className="mx-auto my-6 w-full max-w-2xl rounded-[2rem] bg-[#fffaf0] p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-700">
              Share before it spoils
            </p>
            <h2 id="add-listing-title" className="mt-2 text-3xl font-black text-stone-900">
              Post an extra dabba
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Be honest about ingredients and pickup time. Someone nearby is
              probably skipping a meal right now.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-xl font-bold text-stone-700 shadow-sm transition hover:bg-stone-100"
          >
            ×
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-800">
            {error}
          </p>
        )}

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 sm:col-span-2">
            <span className={labelClass}>What food is extra?</span>
            <input
              className={inputClass}
              value={draft.title}
              onChange={(event) => update('title', event.target.value)}
              placeholder="e.g. Extra veg biryani + raita"
              maxLength={80}
              required
            />
          </label>

          <label className="space-y-2 sm:col-span-2">
            <span className={labelClass}>Description</span>
            <textarea
              className={`${inputClass} min-h-24 resize-y`}
              value={draft.description}
              onChange={(event) => update('description', event.target.value)}
              placeholder="Why is it extra? Is it sealed, refrigerated, or freshly cooked?"
              maxLength={280}
              required
            />
          </label>

          <label className="space-y-2">
            <span className={labelClass}>Pickup location</span>
            <input
              className={inputClass}
              value={draft.location}
              onChange={(event) => update('location', event.target.value)}
              placeholder="Block C lobby"
              maxLength={60}
              required
            />
          </label>

          <label className="space-y-2">
            <span className={labelClass}>Category</span>
            <select
              className={inputClass}
              value={draft.category}
              onChange={(event) => update('category', event.target.value as Category)}
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className={labelClass}>Diet</span>
            <select
              className={inputClass}
              value={draft.diet}
              onChange={(event) => update('diet', event.target.value as Diet)}
            >
              {diets.map((diet) => (
                <option key={diet}>{diet}</option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className={labelClass}>How should it move?</span>
            <select
              className={inputClass}
              value={draft.kind}
              onChange={(event) => update('kind', event.target.value as ListingKind)}
            >
              {kinds.map((kind) => (
                <option key={kind}>{kind}</option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className={labelClass}>Servings</span>
            <input
              className={inputClass}
              type="number"
              min={1}
              max={20}
              value={draft.servings}
              onChange={(event) => update('servings', Number(event.target.value))}
              required
            />
          </label>

          <label className="space-y-2">
            <span className={labelClass}>Credits (if applicable)</span>
            <input
              className={inputClass}
              type="number"
              min={0}
              max={50}
              disabled={draft.kind !== 'Credits'}
              value={draft.credits}
              onChange={(event) => update('credits', Number(event.target.value))}
            />
          </label>

          <label className="space-y-2">
            <span className={labelClass}>Spice level</span>
            <select
              className={inputClass}
              value={draft.spiceLevel}
              onChange={(event) =>
                update('spiceLevel', Number(event.target.value) as ListingDraft['spiceLevel'])
              }
            >
              <option value={0}>No spice</option>
              <option value={1}>Mild 🌶</option>
              <option value={2}>Medium 🌶🌶</option>
              <option value={3}>Hostel-fire 🌶🌶🌶</option>
            </select>
          </label>

          <label className="space-y-2">
            <span className={labelClass}>Available for (hours)</span>
            <input
              className={inputClass}
              type="number"
              min={1}
              max={24}
              value={draft.expiresInHours}
              onChange={(event) => update('expiresInHours', Number(event.target.value))}
              required
            />
          </label>

          <label className="space-y-2 sm:col-span-2">
            <span className={labelClass}>Allergens (comma-separated)</span>
            <input
              className={inputClass}
              value={draft.allergens}
              onChange={(event) => update('allergens', event.target.value)}
              placeholder="Peanuts, dairy, gluten"
              maxLength={100}
            />
          </label>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-black text-stone-700 transition hover:bg-stone-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-orange-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-orange-600/20 transition hover:bg-orange-700"
          >
            Publish dabba 🍱
          </button>
        </div>
      </form>
    </div>
  )
}
