/**
 * Brewhaus database seed.
 * Run via docker exec or one-off container.
 */
import { PrismaClient } from '@prisma/client'
import { seedProducts } from '../src/data/seed-products'
import { badgeDefs } from '../src/data/badges'
import { seedVendors, productVendorMap, auctionProducts } from '../src/data/seed-vendors'
import { seedCollections } from '../src/data/seed-collections'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding Brewhaus marketplace database...')

  // 1. Vendors
  for (const v of seedVendors) {
    await prisma.vendor.upsert({
      where: { slug: v.slug },
      update: { ...v, approvedAt: new Date() },
      create: { ...v, approvedAt: new Date() },
    })
  }
  console.log(`✓ ${seedVendors.length} vendors seeded`)

  // 2. Products with vendor assignment
  for (const p of seedProducts) {
    const vendorSlug = productVendorMap[p.slug] ?? 'brewhaus-origins'
    const vendor = await prisma.vendor.findUnique({ where: { slug: vendorSlug } })
    const isAuctioned = auctionProducts.some((a) => a.productSlug === p.slug)
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        ...p,
        vendorId: vendor?.id,
        listingType: isAuctioned ? 'AUCTION' : 'FIXED',
      },
      create: {
        ...p,
        vendorId: vendor?.id,
        listingType: isAuctioned ? 'AUCTION' : 'FIXED',
      },
    })
  }
  console.log(`✓ ${seedProducts.length} products seeded (vendor-assigned)`)

  // 3. Auctions
  for (const a of auctionProducts) {
    const product = await prisma.product.findUnique({ where: { slug: a.productSlug } })
    if (!product) continue
    const startsAt = new Date()
    const endsAt = new Date(Date.now() + a.durationDays * 24 * 60 * 60 * 1000)
    await prisma.auction.upsert({
      where: { productId: product.id },
      update: {
        startPrice: a.startPrice,
        reservePrice: a.reservePrice,
        bidIncrement: a.bidIncrement,
        startsAt,
        endsAt,
        status: 'LIVE',
      },
      create: {
        productId: product.id,
        startPrice: a.startPrice,
        reservePrice: a.reservePrice,
        bidIncrement: a.bidIncrement,
        startsAt,
        endsAt,
        status: 'LIVE',
      },
    })
  }
  console.log(`✓ ${auctionProducts.length} auctions seeded`)

  // 4. Badges
  for (const b of badgeDefs) {
    await prisma.badge.upsert({
      where: { name: b.name },
      update: b,
      create: b,
    })
  }
  console.log(`✓ ${badgeDefs.length} badges seeded`)

  // 5. Collections
  for (const c of seedCollections) {
    const products = await prisma.product.findMany({
      where: { slug: { in: c.productSlugs } },
      select: { id: true },
    })
    await prisma.collection.upsert({
      where: { slug: c.slug },
      update: {
        title: c.title,
        description: c.description,
        heroEmoji: c.heroEmoji,
        featured: c.featured ?? false,
        products: { set: products.map((p) => ({ id: p.id })) },
      },
      create: {
        slug: c.slug,
        title: c.title,
        description: c.description,
        heroEmoji: c.heroEmoji,
        featured: c.featured ?? false,
        products: { connect: products.map((p) => ({ id: p.id })) },
      },
    })
  }
  console.log(`✓ ${seedCollections.length} collections seeded`)

  console.log('✓ Done')
}

main()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
