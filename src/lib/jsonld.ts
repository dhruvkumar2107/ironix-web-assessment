export interface JsonLdInput {
  name: string;
  handle: string;
  description: string;
  image: string;
  price: string;
  compareAt: string;
  sku: string;
  gtin: string;
  sizes: string[];
  availability: "InStock" | "OutOfStock" | "PreOrder";
  shipping: boolean;
  returns: boolean;
  reviewCount: string;
  ratingValue: string;
}

export const sampleInput: JsonLdInput = {
  name: "The Keeper",
  handle: "the-keeper-black",
  description:
    "Ribbed tank in 220 GSM cotton-rich 2x2 rib (95% combed ringspun cotton, 5% elastane). Body-hugging fit; size up by one for a relaxed fit.",
  image: "https://ironix.in/cdn/shop/files/BLACK-RIB-model_2341caf3-af36-48c9-b7ce-9829517a50e7.webp?width=1200",
  price: "1249",
  compareAt: "1311",
  sku: "TK-1002-B",
  gtin: "",
  sizes: ["S", "M", "L", "XL"],
  availability: "InStock",
  shipping: true,
  returns: true,
  reviewCount: "0",
  ratingValue: "",
};

export type Issue = { level: "error" | "warning" | "ok"; field: string; message: string };

const SHOP = "https://ironix.in";

export function buildJsonLd(i: JsonLdInput): Record<string, unknown> {
  const url = `${SHOP}/products/${i.handle || "product"}`;
  const price = Number(i.price);
  const reviews = Number(i.reviewCount);
  const rating = Number(i.ratingValue);
  const variants = (i.sizes.length ? i.sizes : [""]).map((size) => {
    const sku = i.sku ? `${i.sku}${size ? "-" + size : ""}` : undefined;
    const offer: Record<string, unknown> = {
      "@type": "Offer",
      url: `${url}${size ? `?variant=${size}` : ""}`,
      price: Number.isFinite(price) ? price.toFixed(2) : i.price,
      priceCurrency: "INR",
      availability: `https://schema.org/${i.availability}`,
      itemCondition: "https://schema.org/NewCondition",
    };
    if (i.returns) offer.hasMerchantReturnPolicy = { "@id": `${SHOP}/policies/refund-policy#return-policy` };
    if (i.shipping)
      offer.shippingDetails = {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "INR" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 7, unitCode: "DAY" },
        },
      };
    const v: Record<string, unknown> = {
      "@type": "Product",
      name: size ? `${i.name} - ${size}` : i.name,
      ...(sku ? { sku } : {}),
      ...(i.gtin ? { gtin: i.gtin } : sku ? { mpn: sku } : {}),
      ...(size ? { size } : {}),
      ...(i.image ? { image: i.image } : {}),
      offers: offer,
    };
    return v;
  });
  const doc: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    "@id": `${url}#product`,
    name: i.name,
    url,
    description: i.description,
    ...(i.image ? { image: [i.image] } : {}),
    brand: { "@type": "Brand", name: "IRONIX" },
    variesBy: ["https://schema.org/size"],
    hasVariant: variants,
  };
  if (reviews > 0 && rating > 0) {
    doc.aggregateRating = { "@type": "AggregateRating", ratingValue: rating, reviewCount: reviews };
  }
  return doc;
}

/** Lightweight checks modelled on Google's documented Product / merchant listing fields. Not a substitute for the Rich Results Test. */
export function validate(i: JsonLdInput): Issue[] {
  const out: Issue[] = [];
  const push = (level: Issue["level"], field: string, message: string) => out.push({ level, field, message });
  if (!i.name.trim()) push("error", "name", "Required: product name is empty.");
  else push("ok", "name", "Name present.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i.handle)) push("error", "url", "Handle must be lowercase letters, numbers and hyphens.");
  if (!i.image.trim()) push("error", "image", "Required for merchant listings: add at least one image URL.");
  else if (!/^https:\/\//.test(i.image)) push("error", "image", "Image must be an absolute https:// URL.");
  else push("ok", "image", "Absolute https image.");
  const price = Number(i.price);
  if (!i.price.trim() || !Number.isFinite(price) || price <= 0) push("error", "offers.price", "Price must be a positive number.");
  else push("ok", "offers.price", `Price ₹${price.toLocaleString("en-IN")} INR.`);
  const cmp = Number(i.compareAt);
  if (i.compareAt.trim() && Number.isFinite(cmp) && cmp <= price)
    push("warning", "compareAt", "Compare-at price isn't higher than the price; don't advertise a discount.");
  if (!i.sizes.length) push("warning", "hasVariant", "No sizes selected. Output is a single variant.");
  if (!i.sku.trim()) push("warning", "sku", "No SKU. The IRONIX trio variants have none today (R-30).");
  if (!i.gtin.trim()) push("warning", "gtin", "No GTIN. mpn is used instead. Add barcodes in Admin if they exist.");
  else if (!/^\d{8}$|^\d{12,14}$/.test(i.gtin.trim())) push("error", "gtin", "GTIN must be 8, 12, 13 or 14 digits.");
  if (!i.shipping) push("warning", "shippingDetails", "Recommended for merchant listings: shipping details.");
  if (!i.returns) push("warning", "hasMerchantReturnPolicy", "Recommended: reference the return policy.");
  const reviews = Number(i.reviewCount);
  const rating = Number(i.ratingValue);
  if (i.reviewCount.trim() && (!Number.isInteger(reviews) || reviews < 0)) push("error", "reviewCount", "Review count must be a whole number ≥ 0.");
  if (reviews > 0 && !(rating >= 1 && rating <= 5)) push("error", "ratingValue", "With reviews, the rating must be between 1 and 5.");
  if (reviews === 0 && i.ratingValue.trim())
    push("error", "aggregateRating", "Rating without reviews is misleading markup. It's omitted from the output.");
  if (!(reviews > 0)) push("ok", "aggregateRating", "No rating markup. That's correct while there are 0 reviews (R-09).");
  if (i.description.trim().length < 50) push("warning", "description", "Description is short; plain facts help parsers.");
  return out;
}

export const LIQUID_SNIPPET = `{%- comment -%}
  File: snippets/product-jsonld.liquid
  Render it from sections/main-product.liquid (once, outside any loop):
    {% render 'product-jsonld', product: product %}
  Then remove the theme's existing product JSON-LD (Assumption: the live
  ProductGroup output matches Shopify's {{ product | structured_data }} filter,
  so search the section for "structured_data" or "application/ld+json").

  ASSUMPTION: shipping values below are placeholders. Replace them with
  IRONIX's real shipping policy before publishing.
{%- endcomment -%}
{%- liquid
  assign shop_url = request.origin
  assign ship_rate = 0
  assign transit_min = 2
  assign transit_max = 7
-%}
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ProductGroup",
  "@id": {{ shop_url | append: product.url | append: '#product' | json }},
  "productGroupID": "{{ product.id }}",
  "name": {{ product.title | json }},
  "description": {{ product.description | strip_html | strip_newlines | truncate: 4000 | json }},
  "url": {{ shop_url | append: product.url | json }},
  {%- if product.featured_image %}
  "image": [{{ product.featured_image | image_url: width: 1200 | prepend: 'https:' | json }}],
  {%- endif %}
  "brand": { "@type": "Brand", "name": {{ product.vendor | json }} },
  {%- if product.type != blank %}
  "category": {{ product.type | json }},
  {%- endif %}
  "variesBy": ["https://schema.org/size"],
  "hasVariant": [
    {%- for variant in product.variants %}
    {%- assign v_image = variant.featured_image | default: product.featured_image -%}
    {
      "@type": "Product",
      "@id": {{ shop_url | append: variant.url | append: '#variant' | json }},
      "name": {{ product.title | append: ' - ' | append: variant.title | json }},
      "sku": {{ variant.sku | default: variant.id | append: '' | json }},
      {%- if variant.barcode != blank %}
      "gtin": {{ variant.barcode | json }},
      {%- else %}
      "mpn": {{ variant.sku | default: variant.id | append: '' | json }},
      {%- endif %}
      "size": {{ variant.option1 | json }},
      {%- if v_image %}
      "image": {{ v_image | image_url: width: 1200 | prepend: 'https:' | json }},
      {%- endif %}
      "offers": {
        "@type": "Offer",
        "url": {{ shop_url | append: variant.url | json }},
        "price": {{ variant.price | divided_by: 100.0 | json }},
        "priceCurrency": {{ cart.currency.iso_code | json }},
        "availability": "https://schema.org/{% if variant.available %}InStock{% else %}OutOfStock{% endif %}",
        "itemCondition": "https://schema.org/NewCondition",
        "hasMerchantReturnPolicy": { "@id": {{ shop_url | append: '/policies/refund-policy#return-policy' | json }} },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "IN" },
          "shippingRate": { "@type": "MonetaryAmount", "value": {{ ship_rate }}, "currency": "INR" },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
            "transitTime": { "@type": "QuantitativeValue", "minValue": {{ transit_min }}, "maxValue": {{ transit_max }}, "unitCode": "DAY" }
          }
        }
      }
    }{% unless forloop.last %},{% endunless %}
    {%- endfor %}
  ]
}
</script>`;

export const SAMEAS_SNIPPET = `{%- comment -%} Add to the theme's organisation JSON-LD (layout/theme.liquid) {%- endcomment -%}
"sameAs": [
  "https://www.instagram.com/ironixindia",
  "https://www.facebook.com/people/Ironix/61596258759515/"
],`;

export const VERIFY_STEPS = [
  "Online Store › Themes › ⋯ › Duplicate the live theme. Never edit the live theme directly.",
  "Edit code on the duplicate. Add snippets/product-jsonld.liquid, render it in sections/main-product.liquid, and remove the old product JSON-LD so there's exactly one ProductGroup.",
  "Preview the duplicate on /products/the-keeper-black and /products/the-keeper-trio-black-maroon-green. View source and copy the JSON-LD block.",
  "Paste it into validator.schema.org (syntax and types), then the Rich Results Test 'Code' tab (merchant listing and product snippet eligibility). Expect 0 errors.",
  "Publish. In Search Console, run URL Inspection › Test live URL on both PDPs. Watch Shopping › Merchant listings for new errors over the next 1 to 2 weeks.",
];
