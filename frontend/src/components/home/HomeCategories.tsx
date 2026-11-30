
import CategoryCard from "@/components/categories/CategoryCard";
import { getCategories } from "@/lib/store-api";

export default async function HomeCategories() {
  const categories = await getCategories();

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold">
          Shop by Category
        </h2>

        <p className="mt-3 text-gray-600">
          Explore our product categories.
        </p>
      </div>

      {categories.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-gray-50 p-10 text-center text-gray-500">
          No categories available yet.
        </div>
      )}
    </section>
  );
}