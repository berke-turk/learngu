import { cloneElement, isValidElement, type ReactNode } from "react";

/**
 * Uygulamanın sayfaları (app/**\/page.tsx) sunucu bileşenidir: async fonksiyonlar. Burada küçük bir
 * çözümleyici onları telefonda çalıştırıp hazır React ağacına çevirir; geri kalanını React çizer.
 */
type PageProps = { params: Promise<object>; searchParams: Promise<Record<string, string>> };
type Page = (props: PageProps) => ReactNode | Promise<ReactNode>;

const files = import.meta.glob<{ default: Page }>(["../../app/**/page.tsx", "!../../app/login/**"]);
const pages = new Map(Object.entries(files).map(([f, load]) => [f.replace(/^.*?\/app/, "").replace(/\/page\.tsx$/, "") || "/", load]));

const isAsync = (f: unknown): f is (props: object) => Promise<ReactNode> =>
  typeof f === "function" && f.constructor.name === "AsyncFunction";

async function resolve(node: ReactNode): Promise<ReactNode> {
  if (Array.isArray(node)) return Promise.all(node.map(resolve));
  if (!isValidElement<{ children?: ReactNode }>(node)) return node;
  if (isAsync(node.type)) return resolve(await node.type(node.props));
  const { children } = node.props;
  if (children === undefined || typeof children === "function") return node;
  const done = await resolve(children);
  // Birden çok çocuk ayrı ayrı verilir ki React "key" istemesin
  return Array.isArray(done) ? cloneElement(node, undefined, ...done) : cloneElement(node, undefined, done);
}

export async function renderPage(path: string, search: string): Promise<ReactNode> {
  const load = pages.get(path);
  if (!load) return null;
  const { default: page } = await load();
  const searchParams = Object.fromEntries(new URLSearchParams(search));
  return resolve(await page({ params: Promise.resolve({}), searchParams: Promise.resolve(searchParams) }));
}
