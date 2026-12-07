import { describe, expect, it } from "vitest";
import { Liquid, Tag, type TagToken, type TopLevelToken, type Context, type Emitter } from "liquidjs";
import { LIQUID_SNIPPET } from "@/lib/jsonld";
import { SECTION_LIQUID } from "@/lib/integration";

/** liquidjs engine with the few Shopify-only filters/tags the snippets use, mocked. */
function shopifyEngine() {
  const engine = new Liquid({ jsTruthy: false, strictFilters: true });
  engine.registerFilter("json", (v: unknown) => JSON.stringify(v ?? null));
  engine.registerFilter("image_url", (img: { src?: string } | string | undefined, ...args: unknown[]) => {
    const src = typeof img === "string" ? img : img?.src;
    const width = args.find((a) => Array.isArray(a) && a[0] === "width") as [string, number] | undefined;
    return src ? `//ironix.in/cdn/shop/files/${src}?width=${width?.[1] ?? ""}` : "";
  });
  engine.registerFilter("asset_url", (f: string) => `//ironix.in/cdn/shop/t/1/assets/${f}`);
  // {% schema %} is Shopify-only: ignore its body.
  engine.registerTag(
    "schema",
    class extends Tag {
      constructor(token: TagToken, remain: TopLevelToken[], liquid: Liquid) {
        super(token, remain, liquid);
        while (remain.length) {
          const t = remain.shift()!;
          if ((t as TagToken).name === "endschema") return;
        }
      }
      *render(_ctx: Context, _emitter: Emitter) {}
    },
  );
  return engine;
}

const variant = (id: number, size: string, sku: string, available = true, barcode = "") => ({
  id,
  title: size,
  option1: size,
  sku,
  barcode,
  available,
  price: 124900,
  url: `/products/the-keeper-black?variant=${id}`,
  featured_image: { src: `black-${size}.webp` },
});

const product = {
  id: 8325473042571,
  title: "The Keeper",
  handle: "the-keeper-black",
  url: "/products/the-keeper-black",
  vendor: "IRONIX",
  type: "Rib Tank",
  description: "<p>BUILT TO TRAIN. MADE TO LIVE IN. 220 GSM \"cotton-rich\" rib.</p>",
  featured_image: { src: "BLACK-RIB-model.webp" },
  price: 124900,
  compare_at_price: 131100,
  metafields: { custom: { pack_colors: { value: ["black"] } } },
  variants: [variant(1, "S", "TK-1002-B-S"), variant(2, "M", "TK-1003-B-M", false), variant(3, "L", "", true, "8901234567890")],
};

describe("snippets/product-jsonld.liquid", () => {
  it("renders valid JSON-LD with Shopify-shaped data", async () => {
    const html = await shopifyEngine().parseAndRender(LIQUID_SNIPPET, { product, request: { origin: "https://ironix.in" }, cart: { currency: { iso_code: "INR" } } });
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*)<\/script>/)![1];
    const doc = JSON.parse(json);
    expect(doc["@type"]).toBe("ProductGroup");
    expect(doc.image[0]).toMatch(/^https:\/\/ironix\.in\/cdn\/shop\/files\/BLACK-RIB-model\.webp/);
    expect(doc.description).not.toContain("<p>");
    expect(doc.hasVariant).toHaveLength(3);
    const [s, m, l] = doc.hasVariant;
    expect(s.offers.price).toBe(1249);
    expect(s.offers.priceCurrency).toBe("INR");
    expect(s.mpn).toBe("TK-1002-B-S");
    expect(m.offers.availability).toBe("https://schema.org/OutOfStock");
    expect(l.gtin).toBe("8901234567890"); // barcode wins over mpn
    expect(l.sku).toBe("3"); // falls back to variant id when SKU is blank (the trio case, R-30)
    expect(s.offers.shippingDetails.shippingDestination.addressCountry).toBe("IN");
    expect(s.offers.hasMerchantReturnPolicy["@id"]).toBe("https://ironix.in/policies/refund-policy#return-policy");
    expect(doc.aggregateRating).toBeUndefined();
  });
});

describe("sections/pack-builder.liquid", () => {
  it("renders a parseable data island exposing availability, not stock counts", async () => {
    const html = await shopifyEngine().parseAndRender(SECTION_LIQUID, {
      section: { id: "pb1", settings: { collection: { products: [product] }, max_per_line: 5 } },
    });
    const json = html.match(/<script type="application\/json" id="PackData-pb1">([\s\S]*?)<\/script>/)![1];
    const data = JSON.parse(json);
    expect(data[0].colors).toEqual(["black"]);
    expect(data[0].variants.map((v: { size: string }) => v.size)).toEqual(["S", "M", "L"]);
    expect(JSON.stringify(data)).not.toContain("inventory");
  });
});
