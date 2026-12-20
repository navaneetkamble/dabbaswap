import type { Listing } from '../types'
import { expiryTone, timeLeft } from '../lib/format'

interface Props {
  listing: Listing
  creditsBalance: number
  now: number
  onClaim: (listing: Listing) => void
  onComplete: (listing: Listing) => void
  onCancelClaim: (listing: Listing) => void
  onDelete: (listing: Listing) => void
}

const categoryIcon: Record<Listing['category'], string> = {
  'Home food': '🍱',
  'Mess extra': '🍛',
  Breakfast: '🥞',
  Snacks: '🍌',
  Sweets: '🍬',
}

const dietTone: Record<Listing['diet'], string> = {
  Veg: 'bg-emerald-600',
  Vegan: 'bg-teal-600',
  Egg: 'bg-amber-500',
  'Non-veg': 'bg-red-600',
}

export function ListingCard({
  listing,
  creditsBalance,
  now,
  onClaim,
  onComplete,
  onCancelClaim,
  onDelete,
}: Props) {
  const isMine = listing.owner === 'You'
  const claimedByMe = listing.claimedBy === 'You'
  const expired = new Date(listing.expiresAt).getTime() <= now
  const cannotAfford =
    listing.kind === 'Credits' && listing.credits > creditsBalance

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-orange-900/10 bg-white p-5 shadow-[0_18px_45px_-28px_rgba(124,45,18,0.55)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_-28px_rgba(124,45,18,0.65)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-100 to-orange-200 text-3xl"
          >
            {categoryIcon[listing.category]}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-700">
              {listing.category}
            </p>
            <h3 className="mt-1 text-lg font-black leading-snug text-stone-900">
              {listing.title}
            </h3>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${expiryTone(listing.expiresAt, now)}`}
        >
          {listing.status === 'completed'
            ? 'Rescued ✓'
            : listing.status === 'claimed'
              ? 'Claimed'
              : timeLeft(listing.expiresAt, now)}
        </span>
      </div>

      <p className="mt-4 flex-1 text-sm leading-6 text-stone-600">
        {listing.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-stone-700">
          <span className={`h-2 w-2 rounded-full ${dietTone[listing.diet]}`} />
          {listing.diet}
        </span>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-700">
          {listing.servings} serving{listing.servings === 1 ? '' : 's'}
        </span>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-700">
          {'🌶'.repeat(listing.spiceLevel) || 'No spice'}
        </span>
        <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-900">
          {listing.kind === 'Credits'
            ? `${listing.credits} credits`
            : listing.kind}
        </span>
      </div>

      {listing.allergens.length > 0 && (
        <p className="mt-3 text-xs font-medium text-red-700">
          Contains: {listing.allergens.join(', ')}
        </p>
      )}

      <div className="mt-5 border-t border-dashed border-stone-200 pt-4 text-sm">
        <p className="font-bold text-stone-800">
          {isMine ? 'Posted by you' : `From ${listing.owner}`}
        </p>
        <p className="mt-0.5 text-stone-500">📍 {listing.location}</p>
        {listing.claimedBy && listing.status !== 'available' && (
          <p className="mt-1 text-stone-500">
            {listing.status === 'completed' ? 'Rescued by' : 'Claimed by'}{' '}
            {listing.claimedBy}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {listing.status === 'available' && !isMine && (
          <button
            type="button"
            disabled={expired || cannotAfford}
            onClick={() => onClaim(listing)}
            className="flex-1 rounded-full bg-emerald-800 px-4 py-2.5 text-sm font-black text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
          >
            {expired
              ? 'Expired'
              : cannotAfford
                ? 'Not enough credits'
                : listing.kind === 'Swap'
                  ? 'Offer a swap'
                  : 'Claim this dabba'}
          </button>
        )}

        {listing.status === 'claimed' && claimedByMe && (
          <>
            <button
              type="button"
              onClick={() => onComplete(listing)}
              className="flex-1 rounded-full bg-emerald-800 px-4 py-2.5 text-sm font-black text-white transition hover:bg-emerald-900"
            >
              Picked up ✓
            </button>
            <button
              type="button"
              onClick={() => onCancelClaim(listing)}
              className="rounded-full border border-stone-300 px-4 py-2.5 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
            >
              Cancel
            </button>
          </>
        )}

        {isMine && listing.status !== 'completed' && (
          <button
            type="button"
            onClick={() => onDelete(listing)}
            className="rounded-full border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-50"
          >
            Remove listing
          </button>
        )}

        {listing.status === 'completed' && (
          <p className="rounded-full bg-emerald-50 px-4 py-2.5 text-sm font-black text-emerald-800">
            Meal rescued, waste avoided 🌱
          </p>
        )}
      </div>
    </article>
  )
}
