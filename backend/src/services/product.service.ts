import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../config/database.js";
import slugify from "slugify";

import type {
  CreateProductInput,
  UpdateProductInput,
  ProductQueryInput,
} from "../validators/product.validator.js";

const generateUniqueSlug = async (
  name: string,
  excludeId?: string
): Promise<string> => {
  const baseSlug = slugify(name, {
    lower: true,
    strict: true,
    trim: true,
  });

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.product.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
    });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
};

const productInclude = {
  category: true,
  images: {
    orderBy: {
      sortOrder: "asc" as const,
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
} satisfies Prisma.ProductInclude;

export const createProduct = async (
  data: CreateProductInput
) => {
  const category = await prisma.category.findUnique({
    where: {
      id: data.categoryId,
    },
  });

  if (!category || !category.isActive) {
    throw new Error("INVALID_CATEGORY");
  }

  const slug = await generateUniqueSlug(data.name);

  return prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      shortDescription: data.shortDescription,
      brand: data.brand,
      categoryId: data.categoryId,
      status: data.status ?? "DRAFT",
      isFeatured: data.isFeatured ?? false,

      images: {
        create: data.images?.map((image) => ({
          imageUrl: image.imageUrl,
          altText: image.altText,
          isPrimary: image.isPrimary ?? false,
          sortOrder: image.sortOrder ?? 0,
        })),
      },
    },
    include: productInclude,
  });
};


export async function getProducts(
  filters: ProductQueryInput
) {
  const {
    search,
    categoryId,
    minPrice,
    maxPrice,
    featured,
    inStock,
    sort = "newest",
    page = 1,
    limit = 12,
  } = filters;

  const offset = (page - 1) * limit;

  // ---------------------------------------
  // 1. Product-level conditions
  // ---------------------------------------

  const conditions: Prisma.Sql[] = [
    Prisma.sql`p."status" = 'ACTIVE'`,

    Prisma.sql`c."isActive" = true`,

    Prisma.sql`
      (
        c."parentId" IS NULL
        OR parent."isActive" = true
      )
    `,
  ];

  // Search products
  // Search products by name, brand,
  // short description and full description
  if (search?.trim()) {
    const keyword = search.trim();

    conditions.push(
      Prisma.sql`
        (
          STRPOS(
            LOWER(p."name"),
            LOWER(${keyword})
          ) > 0

          OR STRPOS(
            LOWER(COALESCE(p."brand", '')),
            LOWER(${keyword})
          ) > 0

          OR STRPOS(
            LOWER(COALESCE(p."shortDescription", '')),
            LOWER(${keyword})
          ) > 0

          OR STRPOS(
            LOWER(COALESCE(p."description", '')),
            LOWER(${keyword})
          ) > 0
        )
      `
    );
  }

  // Parent category or subcategory
  if (categoryId) {
    conditions.push(
      Prisma.sql`
        (
          p."categoryId" = ${categoryId}::uuid
          OR c."parentId" = ${categoryId}::uuid
        )
      `
    );
  }

  // Featured products
  if (featured !== undefined) {
    conditions.push(
      Prisma.sql`p."isFeatured" = ${featured}`
    );
  }

  // ---------------------------------------
  // 2. Variant-level conditions
  // ---------------------------------------

  const variantConditions: Prisma.Sql[] = [
    Prisma.sql`v."isActive" = true`,
  ];

  if (minPrice !== undefined) {
    variantConditions.push(
      Prisma.sql`v."price" >= ${minPrice}::numeric`
    );
  }

  if (maxPrice !== undefined) {
    variantConditions.push(
      Prisma.sql`v."price" <= ${maxPrice}::numeric`
    );
  }

  // Available inventory
  if (inStock === true) {
    variantConditions.push(
      Prisma.sql`
        COALESCE(
          i."quantity" - i."reservedQuantity",
          0
        ) > 0
      `
    );
  }

  const variantWhere = Prisma.join(
    variantConditions,
    " AND "
  );

  const requiresMatchingVariant =
    minPrice !== undefined ||
    maxPrice !== undefined ||
    inStock === true;

  // Exclude products without an eligible variant
  // when price or stock filters are applied.
  if (requiresMatchingVariant) {
    conditions.push(
      Prisma.sql`vp."minPrice" IS NOT NULL`
    );
  }

  // inStock=false means products with no
  // active variant having available stock.
  if (inStock === false) {
    conditions.push(
      Prisma.sql`
        NOT EXISTS (
          SELECT 1

          FROM "product_variants" sv

          INNER JOIN "inventory" si
            ON si."variantId" = sv."id"

          WHERE sv."productId" = p."id"
            AND sv."isActive" = true
            AND (
              si."quantity" -
              si."reservedQuantity"
            ) > 0
        )
      `
    );
  }

  const whereClause = Prisma.join(
    conditions,
    " AND "
  );

  // ---------------------------------------
  // 3. Sorting
  // ---------------------------------------

  let orderBy: Prisma.Sql;

  switch (sort) {
    case "oldest":
      orderBy = Prisma.sql`
        p."createdAt" ASC,
        p."id" ASC
      `;
      break;

    case "name_asc":
      orderBy = Prisma.sql`
        LOWER(p."name") ASC,
        p."id" ASC
      `;
      break;

    case "name_desc":
      orderBy = Prisma.sql`
        LOWER(p."name") DESC,
        p."id" ASC
      `;
      break;

    case "price_asc":
      orderBy = Prisma.sql`
        vp."minPrice" ASC NULLS LAST,
        p."id" ASC
      `;
      break;

    case "price_desc":
      orderBy = Prisma.sql`
        vp."minPrice" DESC NULLS LAST,
        p."id" ASC
      `;
      break;

    case "newest":
    default:
      orderBy = Prisma.sql`
        p."createdAt" DESC,
        p."id" DESC
      `;
      break;
  }

  // ---------------------------------------
  // 4. Shared SQL query
  // ---------------------------------------

  const fromClause = Prisma.sql`
    FROM "products" p

    INNER JOIN "categories" c
      ON c."id" = p."categoryId"

    LEFT JOIN "categories" parent
      ON parent."id" = c."parentId"

    LEFT JOIN LATERAL (
      SELECT MIN(v."price") AS "minPrice"

      FROM "product_variants" v

      LEFT JOIN "inventory" i
        ON i."variantId" = v."id"

      WHERE v."productId" = p."id"
        AND ${variantWhere}

    ) vp ON true

    WHERE ${whereClause}
  `;

  // ---------------------------------------
  // 5. Database transaction
  // ---------------------------------------

  return prisma.$transaction(
    async (tx) => {
      // Retrieve filtered product count
      const countResult = await tx.$queryRaw<
        { total: bigint }[]
      >(
        Prisma.sql`
          SELECT COUNT(*) AS "total"
          ${fromClause}
        `
      );

      const total = Number(
        countResult[0]?.total ?? 0
      );

      // Retrieve product IDs in sorted order
      const rows = await tx.$queryRaw<
        {
          id: string;
          displayPrice: Prisma.Decimal | null;
        }[]
      >(
        Prisma.sql`
          SELECT
            p."id",
            vp."minPrice" AS "displayPrice"

          ${fromClause}

          ORDER BY ${orderBy}

          LIMIT ${limit}
          OFFSET ${offset}
        `
      );

      const productIds = rows.map(
        (row) => row.id
      );

      // Retrieve complete product information
      const products =
        productIds.length > 0
          ? await tx.product.findMany({
              where: {
                id: {
                  in: productIds,
                },
              },
              include: productInclude,
            })
          : [];

      // Prisma findMany does not guarantee
      // the same order as the supplied IDs.
      const productMap = new Map(
        products.map((product) => [
          product.id,
          product,
        ])
      );

      const orderedProducts = rows.flatMap(
        (row) => {
          const product = productMap.get(row.id);

          if (!product) {
            return [];
          }

          return [
            {
              ...product,

              displayPrice:
                row.displayPrice?.toString() ??
                null,
            },
          ];
        }
      );

      return {
        products: orderedProducts,

        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel
          .RepeatableRead,
    }
  );
}


export const getProductById = async (
  id: string
) => {
  return prisma.product.findFirst({
    where: {
      id,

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

    include: productInclude,
  });
};

export const getProductBySlug = async (
  slug: string
) => {
  const product = await prisma.product.findFirst({
    where: {
      slug,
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

      attributes: {
        include: {
          values: true,
        },
      },

      variants: {
        where: {
          isActive: true,
        },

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

        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  return product;
};

export const updateProduct = async (
  id: string,
  data: UpdateProductInput
) => {
  const existing = await prisma.product.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: {
        id: data.categoryId,
      },
    });

    if (!category || !category.isActive) {
      throw new Error("INVALID_CATEGORY");
    }
  }

  const slug = data.name
    ? await generateUniqueSlug(data.name, id)
    : existing.slug;

  return prisma.$transaction(async (tx) => {
    // Replace existing images only when images are provided.
    if (data.images !== undefined) {
      await tx.productImage.deleteMany({
        where: {
          productId: id,
          variantId: null,
        },
      });

      if (data.images.length > 0) {
        await tx.productImage.createMany({
          data: data.images.map((image) => ({
            productId: id,
            imageUrl: image.imageUrl,
            altText: image.altText,
            isPrimary: image.isPrimary ?? false,
            sortOrder: image.sortOrder ?? 0,
          })),
        });
      }
    }

    return tx.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined && {
          name: data.name,
          slug,
        }),

        ...(data.description !== undefined && {
          description: data.description,
        }),

        ...(data.shortDescription !== undefined && {
          shortDescription: data.shortDescription,
        }),

        ...(data.brand !== undefined && {
          brand: data.brand,
        }),

        ...(data.categoryId !== undefined && {
          categoryId: data.categoryId,
        }),

        ...(data.status !== undefined && {
          status: data.status,
        }),

        ...(data.isFeatured !== undefined && {
          isFeatured: data.isFeatured,
        }),
      },
      include: productInclude,
    });
  });
};

export const updateProductStatus = async (
  id: string,
  status: "DRAFT" | "ACTIVE" | "ARCHIVED"
) => {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  return prisma.product.update({
    where: { id },
    data: { status },
  });
};

export const deleteProduct = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  // Archive instead of physically deleting.
  // This preserves historical order references.
  return prisma.product.update({
    where: { id },
    data: {
      status: "ARCHIVED",
      isFeatured: false,
    },
  });
};