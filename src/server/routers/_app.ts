import { router } from '@/lib/trpc/trpc'
import { productsRouter } from './products'
import { cartRouter } from './cart'
import { quizRouter } from './quiz'
import { profileRouter } from './profile'
import { guidesRouter } from './guides'
import { reviewsRouter } from './reviews'
import { vendorsRouter } from './vendors'
import { wishlistRouter } from './wishlist'
import { auctionsRouter } from './auctions'
import { collectionsRouter } from './collections'
import { adminRouter } from './admin'
import { vendorRouter } from './vendor'

export const appRouter = router({
  products: productsRouter,
  cart: cartRouter,
  quiz: quizRouter,
  profile: profileRouter,
  guides: guidesRouter,
  reviews: reviewsRouter,
  vendors: vendorsRouter,
  vendor: vendorRouter,
  wishlist: wishlistRouter,
  auctions: auctionsRouter,
  collections: collectionsRouter,
  admin: adminRouter,
})

export type AppRouter = typeof appRouter
