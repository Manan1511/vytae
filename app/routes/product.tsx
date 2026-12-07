import { useEffect } from "react";
import { useLoaderData } from "react-router";
import { SiteShell } from "../components/layout/SiteShell";
import { ProductPage as ProductContent } from "../components/product/ProductPage";
import type { Product } from "../content/products";
import { trackViewItem } from "../lib/analytics";
import { breadcrumbLd, faqLd, productLd, seoMeta } from "../lib/seo";
import { loadCatalog, loadPosts, useLive, type Post } from "../lib/catalog";
import NotFoundPage from "./not-found";

async function loadProductRoute(handle: string | undefined) {
  const [catalog, posts] = await Promise.all([loadCatalog(), loadPosts().catch((): Post[] => [])]);
  const product = catalog.find((p) => p.handle === handle) ?? null;
  return { product, catalog, posts };
}

export function loader({ params }: { params: { handle?: string } }) {
  return loadProductRoute(params.handle);
}

// A product added after the last build has no prerendered data, so the browser reads it from the Storefront.
export async function clientLoader({
  serverLoader,
  params,
}: {
  serverLoader: () => Promise<unknown>;
  params: { handle?: string };
}) {
  try {
    return await serverLoader();
  } catch {
    return loadProductRoute(params.handle);
  }
}
clientLoader.hydrate = true;

export function meta({ loaderData }: { loaderData?: { product: Product | null } }) {
  const product = loaderData?.product;
  if (!product) return [{ title: "Page not found | VYTAE" }];
  const path = `/products/${product.handle}`;
  return seoMeta({
    title: `${product.name} | VYTAE`,
    description: product.sub,
    path,
    image: product.images[0],
    type: "product",
    jsonLd: [
      productLd(product, path),
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Shop", path: "/shop" },
        { name: product.name, path },
      ]),
      ...(product.faqs.length > 0 ? [faqLd(product.faqs)] : []),
    ],
  });
}

export default function ProductPage() {
  const data = useLoaderData<typeof loader>();
  const catalog = useLive(data.catalog, loadCatalog);
  const product = catalog.find((p) => p.handle === data.product?.handle) ?? data.product;
  if (!product) return <NotFoundPage />;
  return <ProductView key={product.handle} product={product} catalog={catalog} posts={data.posts} />;
}

function ProductView({ product, catalog, posts }: { product: Product; catalog: Product[]; posts: Post[] }) {
  useEffect(() => {
    trackViewItem({ item_id: product.handle, item_name: product.name, price: product.price, quantity: 1 });
  }, [product.handle, product.name, product.price]);

  return (
    <SiteShell variant="solid" active="Shop">
      <ProductContent product={product} catalog={catalog} posts={posts} />
    </SiteShell>
  );
}
