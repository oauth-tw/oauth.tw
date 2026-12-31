import { getOgImagePages } from "@cloudflare/nimbus-docs/runtime";
import { OGImageRoute } from "astro-og-canvas";
import { ogCardConfig } from "./_og-card-config";

// Prerender every OG card as a static asset so `output: "server"` doesn't
// turn image generation into an on-demand route.
export const prerender = true;

// One card per page, written at the page's `ogImageUrl`.
export const { getStaticPaths, GET } = await OGImageRoute({
  pages: await getOgImagePages(),
  getImageOptions: (_path, page) => ({
    // 首頁標題自動換行會把「正體中文」切成兩半，OG 圖上改在它前面斷行
    title:
      _path === "index.png"
        ? page.title.replace(" 正體中文", "\n正體中文")
        : page.title,
    description: page.description ?? "",
    ...ogCardConfig,
  }),
});
