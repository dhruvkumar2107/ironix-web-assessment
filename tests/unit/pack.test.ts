import { describe, expect, it } from "vitest";
import { decodeShare, encodeShare, PRODUCTS, recommendSize, resolvePack } from "@/lib/pack";
import { buildJsonLd, sampleInput, validate } from "@/lib/jsonld";

describe("catalogue", () => {
  it("has the 18 real products: 4 singles, 10 combos, 4 trios", () => {
    expect(PRODUCTS).toHaveLength(18);
    expect(PRODUCTS.filter((p) => p.tier === 1)).toHaveLength(4);
    expect(PRODUCTS.filter((p) => p.tier === 2)).toHaveLength(10);
    expect(PRODUCTS.filter((p) => p.tier === 3)).toHaveLength(4);
  });
});

describe("resolvePack", () => {
  it("is empty with no colours", () => expect(resolvePack([], "M").status).toBe("empty"));
  it("resolves a combo regardless of pick order", () => {
    const a = resolvePack(["maroon", "green"], "L");
    const b = resolvePack(["green", "maroon"], "L");
    expect(a.status).toBe("ok");
    if (a.status === "ok" && b.status === "ok") {
      expect(a.product.handle).toBe("ribbed-vest-combo-green-maroon");
      expect(b.product.handle).toBe(a.product.handle);
      expect(a.product.price).toBe(1799);
      expect(a.saving).toBe(2622 - 1799);
    }
  });
  it("asks for a size before stock is known", () => expect(resolvePack(["black"], null).status).toBe("need-size"));
  it("explains that repeated-colour trios do not exist, with alternatives", () => {
    const r = resolvePack(["black", "black", "green"], "M");
    expect(r.status).toBe("no-product");
    if (r.status === "no-product") {
      const kinds = r.alternatives.map((a) => a.kind);
      expect(kinds).toContain("product");
      expect(kinds).toContain("split");
      const split = r.alternatives.find((a) => a.kind === "split")!;
      expect(split.price).toBe(1799 + 1249);
    }
  });
  it("handles a triple of one colour as combo + single", () => {
    const r = resolvePack(["white", "white", "white"], "S");
    expect(r.status).toBe("no-product");
    if (r.status === "no-product") expect(r.alternatives.some((a) => a.kind === "split")).toBe(true);
  });
  it("flags sample out-of-stock sizes and offers in-stock options", () => {
    const r = resolvePack(["white", "white"], "XL");
    expect(r.status).toBe("out-of-stock");
    if (r.status === "out-of-stock") {
      expect(r.alternatives.length).toBeGreaterThan(0);
      expect(r.alternatives.every((a) => a.size !== "XL" || a.colors?.join() !== "white,white")).toBe(true);
    }
  });
});

describe("recommendSize", () => {
  it("maps chest to the chart", () => {
    const r = recommendSize({ chest: "39", unit: "in", pref: "body" });
    expect(r.ok && r.size).toBe("M");
  });
  it("sizes up for relaxed fit, per the brand note", () => {
    const r = recommendSize({ chest: "39", unit: "in", pref: "relaxed" });
    expect(r.ok && r.size).toBe("L");
  });
  it("converts cm", () => {
    const r = recommendSize({ chest: "104", unit: "cm", pref: "body" }); // 40.9in
    expect(r.ok && r.size).toBe("L");
  });
  it("rejects invalid input", () => {
    expect(recommendSize({ chest: "", unit: "in", pref: "body" }).ok).toBe(false);
    expect(recommendSize({ chest: "abc", unit: "in", pref: "body" }).ok).toBe(false);
    expect(recommendSize({ chest: "-5", unit: "in", pref: "body" }).ok).toBe(false);
    expect(recommendSize({ chest: "99", unit: "in", pref: "body" }).ok).toBe(false); // probably cm
  });
  it("is honest outside the chart", () => {
    const r = recommendSize({ chest: "47", unit: "in", pref: "body" });
    expect(r.ok && r.size).toBe("XL");
    if (r.ok) expect(r.confidence).toBeLessThan(50);
  });
});

describe("share URL", () => {
  it("round-trips", () => {
    const q = encodeShare(["green", "maroon"], "L");
    expect(decodeShare("?" + q)).toEqual({ colors: ["green", "maroon"], size: "L", warnings: [] });
  });
  it("sanitises bad params", () => {
    const d = decodeShare("?c=green.purple.black.white.maroon&s=XXL");
    expect(d.colors).toEqual(["green", "black", "white"]);
    expect(d.size).toBeNull();
    expect(d.warnings.length).toBeGreaterThanOrEqual(2);
  });
});

describe("JSON-LD", () => {
  it("emits no rating with zero reviews and no errors for the sample", () => {
    const doc = buildJsonLd(sampleInput);
    expect(doc.aggregateRating).toBeUndefined();
    expect(validate(sampleInput).filter((i) => i.level === "error")).toHaveLength(0);
  });
  it("errors on a rating without reviews", () => {
    expect(validate({ ...sampleInput, ratingValue: "5" }).some((i) => i.field === "aggregateRating" && i.level === "error")).toBe(true);
  });
});
