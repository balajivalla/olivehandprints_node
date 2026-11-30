import { Prisma } from "../generated/prisma/client.js";

import { prisma } from "../config/database.js";

import { CommerceError } from "../utils/commerce-error.js";

import { runCommerceTransaction } from "../utils/transaction.js";

import type {
  AddCartItemInput,
} from "../validators/cart.validator.js";

// =====================================
// 1. Cart relation configuration
// =====================================

const cartInclude = {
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
        },
      },

      variant: {
        include: {
          inventory: true,

          images: {
            orderBy: {
              sortOrder: "asc",
            },
          },

          attributeValues: {
            include: {
              attributeValue: {
                include: {
                  attribute: true,
                },
              },
            },
          },
        },
      },
    },
  },
} satisfies Prisma.CartInclude;

type CartWithItems = Prisma.CartGetPayload<{
  include: typeof cartInclude;
}>;

// =====================================
// 2. Calculate available inventory
// =====================================

function calculateAvailableStock(
  inventory: {
    quantity: number;
    reservedQuantity: number;
  } | null
): number {
  if (!inventory) {
    return 0;
  }

  return Math.max(
    0,
    inventory.quantity -
      inventory.reservedQuantity
  );
}

// =====================================
// 3. Check product availability
// =====================================

function isProductAvailable(
  product: {
    status: string;

    category: {
      isActive: boolean;

      parent: {
        isActive: boolean;
      } | null;
    };
  }
): boolean {
  return (
    product.status === "ACTIVE" &&
    product.category.isActive &&
    (
      !product.category.parent ||
      product.category.parent.isActive
    )
  );
}

// =====================================
// 4. Format cart response
// =====================================

function formatCart(
  cart: CartWithItems | null
) {
  if (!cart) {
    return {
      id: null,

      items: [],

      totals: {
        totalItems: 0,
        totalQuantity: 0,
        subtotal: "0.00",
        hasUnavailableItems: false,
      },
    };
  }

  let subtotal = new Prisma.Decimal(0);

  let totalQuantity = 0;

  let hasUnavailableItems = false;

  const items = cart.items.map((item) => {
    const availableStock =
      calculateAvailableStock(
        item.variant.inventory
      );

    const unitPrice = item.variant.price;

    const lineTotal = unitPrice.mul(
      item.quantity
    );

    const isAvailable =
      isProductAvailable(item.product) &&
      item.variant.isActive &&
      item.variant.productId ===
        item.productId &&
      item.quantity > 0 &&
      availableStock >= item.quantity;

    if (isAvailable) {
      subtotal = subtotal.add(lineTotal);
    } else {
      hasUnavailableItems = true;
    }

    totalQuantity += item.quantity;

    const primaryImage =
      item.variant.images.find(
        (image) => image.isPrimary
      ) ??
      item.variant.images[0] ??
      item.product.images.find(
        (image) =>
          image.isPrimary &&
          !image.variantId
      ) ??
      item.product.images.find(
        (image) => !image.variantId
      );

    const attributes =
      item.variant.attributeValues.map(
        (value) => ({
          name:
            value.attributeValue.attribute
              .name,

          value:
            value.attributeValue.value,
        })
      );

    return {
      id: item.id,

      productId: item.productId,

      variantId: item.variantId,

      productName: item.product.name,

      productSlug: item.product.slug,

      variantName: item.variant.variantName,

      sku: item.variant.sku,

      imageUrl:
        primaryImage?.imageUrl ?? null,

      attributes,

      quantity: item.quantity,

      unitPrice: unitPrice.toFixed(2),

      lineTotal: lineTotal.toFixed(2),

      availableStock,

      isAvailable,
    };
  });

  return {
    id: cart.id,

    items,

    totals: {
      totalItems: items.length,

      totalQuantity,

      subtotal: subtotal.toFixed(2),

      hasUnavailableItems,
    },
  };
}

// =====================================
// 5. Retrieve cart using a transaction
// =====================================

async function readCart(
  tx: Prisma.TransactionClient,
  userId: string
) {
  const cart = await tx.cart.findUnique({
    where: {
      userId,
    },

    include: cartInclude,
  });

  return formatCart(cart);
}

// =====================================
// 6. Retrieve or create customer cart
// =====================================

async function getOrCreateCart(
  tx: Prisma.TransactionClient,
  userId: string
) {
  return tx.cart.upsert({
    where: {
      userId,
    },

    update: {},

    create: {
      userId,
    },
  });
}

// =====================================
// 7. Validate product and variant
// =====================================

async function validateCartVariant(
  tx: Prisma.TransactionClient,
  productId: string,
  variantId: string
) {
  const variant =
    await tx.productVariant.findUnique({
      where: {
        id: variantId,
      },

      include: {
        inventory: true,

        product: {
          include: {
            category: {
              include: {
                parent: true,
              },
            },
          },
        },
      },
    });

  if (
    !variant ||
    variant.productId !== productId
  ) {
    throw new CommerceError(
      404,
      "VARIANT_NOT_FOUND",
      "The selected product variant was not found."
    );
  }

  if (
    !variant.isActive ||
    !isProductAvailable(variant.product)
  ) {
    throw new CommerceError(
      409,
      "PRODUCT_UNAVAILABLE",
      "This product is currently unavailable."
    );
  }

  return variant;
}

// =====================================
// 8. Validate requested quantity
// =====================================

function validateQuantity(
  quantity: number,
  availableStock: number
) {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 1000
  ) {
    throw new CommerceError(
      400,
      "INVALID_QUANTITY",
      "Quantity must be between 1 and 1000."
    );
  }

  if (quantity > availableStock) {
    throw new CommerceError(
      409,
      "INSUFFICIENT_STOCK",
      `Only ${availableStock} units are currently available.`
    );
  }
}

// =====================================
// 9. Get customer cart
// =====================================

export async function getCart(
  userId: string
) {
  const cart = await prisma.cart.findUnique({
    where: {
      userId,
    },

    include: cartInclude,
  });

  return formatCart(cart);
}

// =====================================
// 10. Add item to cart
// =====================================

export async function addCartItem(
  userId: string,
  data: AddCartItemInput
) {
  return runCommerceTransaction(
    async (tx) => {
      const variant =
        await validateCartVariant(
          tx,
          data.productId,
          data.variantId
        );

      const availableStock =
        calculateAvailableStock(
          variant.inventory
        );

      const cart = await getOrCreateCart(
        tx,
        userId
      );

      const existingItem =
        await tx.cartItem.findUnique({
          where: {
            cartId_variantId: {
              cartId: cart.id,
              variantId: data.variantId,
            },
          },
        });

      const newQuantity =
        (existingItem?.quantity ?? 0) +
        data.quantity;

      validateQuantity(
        newQuantity,
        availableStock
      );

      await tx.cartItem.upsert({
        where: {
          cartId_variantId: {
            cartId: cart.id,
            variantId: data.variantId,
          },
        },

        update: {
          quantity: newQuantity,
        },

        create: {
          cartId: cart.id,

          productId: data.productId,

          variantId: data.variantId,

          quantity: data.quantity,
        },
      });

      return readCart(tx, userId);
    }
  );
}

// =====================================
// 11. Update cart item quantity
// =====================================

export async function updateCartItem(
  userId: string,
  itemId: string,
  quantity: number
) {
  return runCommerceTransaction(
    async (tx) => {
      const item =
        await tx.cartItem.findFirst({
          where: {
            id: itemId,

            cart: {
              userId,
            },
          },
        });

      if (!item) {
        throw new CommerceError(
          404,
          "CART_ITEM_NOT_FOUND",
          "Cart item was not found."
        );
      }

      const variant =
        await validateCartVariant(
          tx,
          item.productId,
          item.variantId
        );

      const availableStock =
        calculateAvailableStock(
          variant.inventory
        );

      validateQuantity(
        quantity,
        availableStock
      );

      await tx.cartItem.update({
        where: {
          id: item.id,
        },

        data: {
          quantity,
        },
      });

      return readCart(tx, userId);
    }
  );
}

// =====================================
// 12. Remove individual cart item
// =====================================

export async function removeCartItem(
  userId: string,
  itemId: string
) {
  return runCommerceTransaction(
    async (tx) => {
      const result =
        await tx.cartItem.deleteMany({
          where: {
            id: itemId,

            cart: {
              userId,
            },
          },
        });

      if (result.count === 0) {
        throw new CommerceError(
          404,
          "CART_ITEM_NOT_FOUND",
          "Cart item was not found."
        );
      }

      return readCart(tx, userId);
    }
  );
}

// =====================================
// 13. Clear shopping cart
// =====================================

export async function clearCart(
  userId: string
) {
  return runCommerceTransaction(
    async (tx) => {
      await tx.cartItem.deleteMany({
        where: {
          cart: {
            userId,
          },
        },
      });

      return readCart(tx, userId);
    }
  );
}