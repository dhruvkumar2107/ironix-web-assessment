export const SECTION_LIQUID = `{%- comment -%}
  sections/pack-builder.liquid: data island for the Pack Builder.
  Merchant setup: a collection holding the 18 Keeper products, and a
  product metafield custom.pack_colors (list.single_line_text_field),
  e.g. ["green","maroon"]. Only availability is exposed, never stock counts.
{%- endcomment -%}
{%- assign source = section.settings.collection -%}
<div class="pack-builder" data-pack-builder data-max="{{ section.settings.max_per_line }}"></div>
<script type="application/json" id="PackData-{{ section.id }}">
[
  {%- for p in source.products %}
  {
    "handle": {{ p.handle | json }},
    "title": {{ p.title | json }},
    "colors": {{ p.metafields.custom.pack_colors.value | json }},
    "price": {{ p.price | json }},
    "compareAt": {{ p.compare_at_price | json }},
    "variants": [
      {%- for v in p.variants %}
      { "id": {{ v.id }}, "size": {{ v.option1 | json }}, "available": {{ v.available | json }} }
      {%- unless forloop.last %},{% endunless %}
      {%- endfor %}
    ]
  }{% unless forloop.last %},{% endunless %}
  {%- endfor %}
]
</script>
<script src="{{ 'pack-builder.js' | asset_url }}" defer></script>

{% schema %}
{
  "name": "Pack builder",
  "settings": [
    { "type": "collection", "id": "collection", "label": "Products to combine" },
    { "type": "range", "id": "max_per_line", "label": "Max per pack per order", "min": 1, "max": 10, "step": 1, "default": 5 }
  ],
  "presets": [{ "name": "Pack builder" }]
}
{% endschema %}`;

export const ADD_JS = `// assets/pack-builder.js (excerpt): add the resolved variant and re-render the cart drawer
async function addPack(variantId, quantity) {
  const res = await fetch(window.Shopify.routes.root + 'cart/add.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      items: [{ id: variantId, quantity }],
      sections: 'cart-drawer',            // Section Rendering API: fresh drawer HTML
      sections_url: window.location.pathname,
    }),
  });
  if (res.status === 422) {               // e.g. sold out or quantity unavailable
    const { description } = await res.json();
    throw new Error(description);
  }
  if (!res.ok) throw new Error('Cart unavailable, please retry');
  return res.json();                      // { items, sections: { 'cart-drawer': '<html>' } }
}`;

export const STEPS = [
  ["Data", "Tag each of the 18 products with custom.pack_colors (a metafield) and put them in one collection. No new products, prices or SKUs."],
  ["Render", "sections/pack-builder.liquid outputs a JSON data island with variant IDs and availability. Merchants add it in the theme editor (or ship it as a theme app extension app block)."],
  ["Resolve", "The same pure resolver as this prototype (sorted colour multiset → product) runs in assets/pack-builder.js."],
  ["Cart", "POST /cart/add.js with the resolved variant ID. Use the Section Rendering API to refresh the theme's cart drawer, and handle 422 responses."],
  ["Share", "Encode ?c=green.maroon&s=L on the page URL. For a whole cart, Shopify cart permalinks (/cart/<variant_id>:<qty>) already exist."],
  ["Measure", "Publish a custom Customer Event (pack_builder_add) from the storefront for GA4 and Meta via Settings › Customer events."],
];

export const LIMITS = [
  ["Inventory is per combo product", "Combos and singles are separate products (R-08), so stock doesn't share. Assumption: that's the current setup. Shopify's Bundles app or a Cart Transform function could model “2 × single” as a bundle instead. Check plan eligibility and app compatibility before switching."],
  ["Per-order limits aren't native in the theme", "/cart/add.js enforces stock, not “max 5 per customer”. The UI limit is advisory. A hard rule needs a Cart & Checkout Validation Function (Shopify Functions); availability depends on app type and plan, so check before promising."],
  ["Liquid exposes what you print", "Print variant.available only. Printing inventory_quantity would leak stock levels into page source."],
  ["Collection size", "Liquid paginates collection.products at 50 per page. Fine for 18 products; a bigger catalogue should use the Storefront API instead."],
  ["Theme coupling", "The cart drawer markup and section ID differ per theme (this store runs a customised Ritual 4.1.1, R-01). Test on a duplicate theme first."],
];
