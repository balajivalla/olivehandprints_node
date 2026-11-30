import { Prisma } from "../generated/prisma/client.js";

import { prisma } from "../config/database.js";

import { CommerceError } from "../utils/commerce-error.js";

import { runCommerceTransaction } from "../utils/transaction.js";

// =====================================
// 1. Wishlist relations
// =====================================

const wishlistInclude = {
  items: {
    orderBy: {
      createdAt: "desc",
    },

    include: {
      product: {
        include: {
          category: {
            include: {
              parent: true,
            },
          },

          images: {
            orderBy: {
              sortOrder: "asc",
            },
          },

          variants: {
            where: {
              isActive: true,
            },

            include: {
              inventory: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.WishlistInclude;

type WishlistWithItems =
  Prisma.WishlistGetPayload<{
    include: typeof wishlistInclude;
  }>;

// =====================================
// 2. Format wishlist response
// =====================================

function formatWishlist(
  wishlist: WishlistWithItems | null
) {
  if (!wishlist) {
    return {
      id: null,

      items: [],

      totalItems: 0,
    };
  }

  const items = wishlist.items.map(
    (item) => {
      const product = item.product;

      const isAvailable =
        product.status === "ACTIVE" &&
        product.category.isActive &&
        (
          !product.category.parent ||
          product.category.parent.isActive
        );

      return {
        id: item.id,

        productId: item.productId,

        createdAt: item.createdAt,

        isAvailable,

        product,
      };
    }
  );

  return {
    id: wishlist.id,

    items,

    totalItems: items.length,
  };
}

// =====================================
// 3. Retrieve wishlist in transaction
// =====================================

async function readWishlist(
  tx: Prisma.TransactionClient,
  userId: string
) {
  const wishlist =
    await tx.wishlist.findUnique({
      where: {
        userId,
      },

      include: wishlistInclude,
    });

  return formatWishlist(wishlist);
}

// =====================================
// 4. Get customer wishlist
// =====================================

export async function getWishlist(
  userId: string
) {
  const wishlist =
    await prisma.wishlist.findUnique({
      where: {
        userId,
      },

      include: wishlistInclude,
    });

  return formatWishlist(wishlist);
}

// =====================================
// 5. Add product to wishlist
// =====================================

export async function addWishlistItem(
  userId: string,
  productId: string
) {
  return runCommerceTransaction(
    async (tx) => {
      const product =
        await tx.product.findFirst({
          where: {
            id: productId,

            status: "ACTIVE",

            category: {
              isActive: true,

              OR: [
                {
                  parentId: null,
                },

                {
                  parent: {
                    isActive: true,
                  },
                },
              ],
            },
          },
        });

      if (!product) {
        throw new CommerceError(
          404,
          "PRODUCT_NOT_FOUND",
          "Product is unavailable or was not found."
        );
      }

      const wishlist =
        await tx.wishlist.upsert({
          where: {
            userId,
          },

          update: {},

          create: {
            userId,
          },
        });

      await tx.wishlistItem.upsert({
        where: {
          wishlistId_productId: {
            wishlistId: wishlist.id,

            productId,
          },
        },

        update: {},

        create: {
          wishlistId: wishlist.id,

          productId,
        },
      });

      return readWishlist(tx, userId);
    }
  );
}

// =====================================
// 6. Remove product from wishlist
// =====================================

export async function removeWishlistItem(
  userId: string,
  productId: string
) {
  return runCommerceTransaction(
    async (tx) => {
      await tx.wishlistItem.deleteMany({
        where: {
          productId,

          wishlist: {
            userId,
          },
        },
      });

      return readWishlist(tx, userId);
    }
  );
}

// =====================================
// 7. Clear wishlist
// =====================================

export async function clearWishlist(
  userId: string
) {
  return runCommerceTransaction(
    async (tx) => {
      await tx.wishlistItem.deleteMany({
        where: {
          wishlist: {
            userId,
          },
        },
      });

      return readWishlist(tx, userId);
    }
  );
}