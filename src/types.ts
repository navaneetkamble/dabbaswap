export type Diet = 'Veg' | 'Vegan' | 'Egg' | 'Non-veg'
export type ListingKind = 'Free' | 'Swap' | 'Credits'
export type ListingStatus = 'available' | 'claimed' | 'completed'
export type Category =
  | 'Home food'
  | 'Mess extra'
  | 'Breakfast'
  | 'Snacks'
  | 'Sweets'

export interface Listing {
  id: string
  title: string
  description: string
  owner: string
  location: string
  category: Category
  diet: Diet
  kind: ListingKind
  servings: number
  credits: number
  spiceLevel: 0 | 1 | 2 | 3
  allergens: string[]
  createdAt: string
  expiresAt: string
  status: ListingStatus
  claimedBy?: string
}

export interface Activity {
  id: string
  message: string
  createdAt: string
}

export interface ListingDraft {
  title: string
  description: string
  location: string
  category: Category
  diet: Diet
  kind: ListingKind
  servings: number
  credits: number
  spiceLevel: 0 | 1 | 2 | 3
  allergens: string
  expiresInHours: number
}
