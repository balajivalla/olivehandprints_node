import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../config/database.js";
import slugify from "slugify";

import type {
  CreateProductInput,
  UpdateProductInput,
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
};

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

export const getProducts = async (
  filters: {
    search?: string;
    categoryId?: string;
    page: number;
    limit: number;
  }
) => {
  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",

    // Include only active categories
    // and categories with active parents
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

    AND: [
      // Category and subcategory filtering
      ...(filters.categoryId
        ? [
            {
              OR: [
                {
                  categoryId: filters.categoryId,
                },
                {
                  category: {
                    parentId: filters.categoryId,
                  },
                },
              ],
            },
          ]
        : []),

      // Product search filtering
      ...(filters.search
        ? [
            {
              OR: [
                {
                  name: {
                    contains: filters.search,
                    mode: "insensitive" as const,
                  },
                },
                {
                  brand: {
                    contains: filters.search,
                    mode: "insensitive" as const,
                  },
                },
                {
                  shortDescription: {
                    contains: filters.search,
                    mode: "insensitive" as const,
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  // Calculate the number of records to skip
  const skip = (filters.page - 1) * filters.limit;

  // Retrieve products and total count
  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,

      orderBy: [
        {
          createdAt: "desc",
        },
        {
          id: "desc",
        },
      ],

      skip,
      take: filters.limit,
    }),

    prisma.product.count({
      where,
    }),
  ]);

  // Return products with pagination information
  return {
    products,

    pagination: {
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
};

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