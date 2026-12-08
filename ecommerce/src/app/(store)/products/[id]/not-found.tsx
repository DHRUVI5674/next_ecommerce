import Breadcrumbs from "@/components/ui/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/products" },
          { label: "Not found" },
        ]}
      />

      <div className="mx-auto mt-10 max-w-2xl animate-fade-up">
        <p className="text-center eyebrow">Error 404</p>
        <EmptyState
          className="mt-6"
          title="Product not found"
          description="The piece you're looking for is unavailable or may have been removed from the collection."
          actionLabel="Back to Shop"
          actionHref="/products"
        />
      </div>
    </div>
  );
}
