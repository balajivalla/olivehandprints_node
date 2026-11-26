import { prisma } from "../config/database.js";
import slugify from "slugify";

import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../validators/category.validator.js";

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
    const existing = await prisma.category.findFirst({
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

export const createCategory = async (
  data: CreateCategoryInput
) => {
  if (data.parentId) {
    const parent = await prisma.category.findUnique({
      where: { id: data.parentId },
    });

    if (!parent) {
      throw new Error("PARENT_CATEGORY_NOT_FOUND");
    }

    if (parent.parentId) {
      throw new Error("NESTED_SUBCATEGORIES_NOT_ALLOWED");
    }
  }

  const slug = await generateUniqueSlug(data.name);

  return prisma.category.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      image: data.image,
      parentId: data.parentId ?? null,
      isActive: data.isActive ?? true,
    },
    include: {
      parent: true,
      children: true,
    },
  });
};

export const getCategories = async () => {
  return prisma.category.findMany({
    where: {
      isActive: true,
      parentId: null,
    },
    include: {
      children: {
        where: {
          isActive: true,
        },
        orderBy: {
          name: "asc",
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });
};

export const getCategoryById = async (
  id: string
) => {
  return prisma.category.findFirst({
    where: {
      id,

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

    include: {
      parent: true,

      children: {
        where: {
          isActive: true,
        },

        orderBy: {
          name: "asc",
        },
      },

      products: {
        where: {
          status: "ACTIVE",
        },
      },
    },
  });
};

export const updateCategory = async (
  id: string,
  data: UpdateCategoryInput
) => {
  const childrenCount =
    await prisma.category.count({
      where: {
        parentId: id,
      },
    });

  if (childrenCount > 0) {
    throw new Error(
      "CATEGORY_HAS_CHILDREN"
    );
  }

  const existing = await prisma.category.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("CATEGORY_NOT_FOUND");
  }

  if (data.parentId === id) {
    throw new Error("CATEGORY_CANNOT_BE_OWN_PARENT");
  }

  if (data.parentId) {
    const parent = await prisma.category.findUnique({
      where: { id: data.parentId },
    });

    if (!parent) {
      throw new Error("PARENT_CATEGORY_NOT_FOUND");
    }

    if (parent.parentId || parent.id === id) {
      throw new Error("INVALID_PARENT_CATEGORY");
    }
  }

  const slug = data.name
    ? await generateUniqueSlug(data.name, id)
    : existing.slug;

  return prisma.category.update({
    where: { id },
    data: {
      ...(data.name !== undefined && {
        name: data.name,
        slug,
      }),
      ...(data.description !== undefined && {
        description: data.description,
      }),
      ...(data.image !== undefined && {
        image: data.image,
      }),
      ...(data.parentId !== undefined && {
        parentId: data.parentId,
      }),
      ...(data.isActive !== undefined && {
        isActive: data.isActive,
      }),
    },
    include: {
      parent: true,
      children: true,
    },
  });
};

export const deleteCategory = async (id: string) => {
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      products: true,
      children: true,
    },
  });

  if (!category) {
    throw new Error("CATEGORY_NOT_FOUND");
  }

  if (category.products.length > 0) {
    throw new Error("CATEGORY_HAS_PRODUCTS");
  }

  if (category.children.length > 0) {
    throw new Error("CATEGORY_HAS_CHILDREN");
  }

  return prisma.category.delete({
    where: { id },
  });
};