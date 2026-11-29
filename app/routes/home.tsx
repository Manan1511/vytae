import { useLoaderData } from "react-router";
import { Collection } from "../components/home/Collection";
import { Hero } from "../components/home/Hero";
import { Marquee } from "../components/home/Marquee";
import { Passport } from "../components/home/Passport";
import { Reviews } from "../components/home/Reviews";
import { Science } from "../components/home/Science";
import { Standard } from "../components/home/Standard";
import { Ugc } from "../components/home/Ugc";
import { SiteShell } from "../components/layout/SiteShell";
import { homeArticles, loadCatalog, loadPosts, useLive } from "../lib/catalog";
import { organizationLd, seoMeta, websiteLd } from "../lib/seo";

export function meta() {
  return seoMeta({
    title: "VYTAE · Life, Absorbed.",
    description: "Purposeful, science-led supplements, formulated around what your body can absorb.",
    path: "/",
    jsonLd: [organizationLd(), websiteLd()],
  });
}

export async function loader() {
  const [products, posts] = await Promise.all([loadCatalog(), loadPosts()]);
  return { products, articles: homeArticles(posts) };
}

const loadHomeArticles = async () => homeArticles(await loadPosts());

export default function Home() {
  const data = useLoaderData<typeof loader>();
  const products = useLive(data.products, loadCatalog);
  const articles = useLive(data.articles, loadHomeArticles);
  return (
    <SiteShell>
      <Hero />
      <Marquee />
      <Standard />
      <Collection products={products} />
      <Passport />
      <Reviews />
      <Science articles={articles} />
      <Ugc />
    </SiteShell>
  );
}
