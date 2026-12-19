// src/utils/productUtils.js
// Utility functions for robust product image mapping, category normalization, and lifestyle image detection

export const getProductImage = (p) => {
  if (!p) return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800";

  const title = (p.title || "").toLowerCase();
  const catName = (p.category?.name || "").toLowerCase();
  const rawThumbnail = p.thumbnail || "";
  const rawFirstImage = p.images?.[0] || "";

  // Return valid product image if present
  if (rawThumbnail && rawThumbnail.trim() !== "") return rawThumbnail;
  if (rawFirstImage && rawFirstImage.trim() !== "") return rawFirstImage;

  // 5. High-resolution editorial category-based fallback
  if (catName.includes("elect") || title.includes("audio") || title.includes("headphone")) {
    return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800";
  }
  if (catName.includes("fash") || catName.includes("apparel") || catName.includes("dress")) {
    return "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800";
  }
  if (catName.includes("watch")) {
    return "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=800";
  }
  if (catName.includes("beauty")) {
    return "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800";
  }
  if (catName.includes("home") || catName.includes("kitchen")) {
    return "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?q=80&w=800";
  }
  if (catName.includes("sport")) {
    return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800";
  }
  if (catName.includes("book") || catName.includes("station")) {
    return "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800";
  }
  if (catName.includes("toy") || catName.includes("baby")) {
    return "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?q=80&w=800";
  }
  if (catName.includes("grocer") || catName.includes("gourmet")) {
    return "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800";
  }
  if (catName.includes("auto")) {
    return "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=800";
  }

  return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800";
};

// Curated high-resolution category image resolver
export const getCategoryImage = (cat) => {
  if (cat?.image && typeof cat.image === "string" && cat.image.trim() !== "" && !cat.image.includes("dfcegojrsextdaknjoj1")) {
    return cat.image;
  }
  const name = (cat?.name || "").toLowerCase();
  if (name.includes("elect") || name.includes("gadget") || name.includes("audio")) {
    return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600";
  }
  if (name.includes("western") || name.includes("dress")) {
    return "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=600";
  }
  if (name.includes("ethnic") || name.includes("saree") || name.includes("kurta")) {
    return "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600";
  }
  if (name.includes("men") || name.includes("shirt")) {
    return "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=600";
  }
  if (name.includes("fash") || name.includes("apparel") || name.includes("cloth")) {
    return "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=600";
  }
  if (name.includes("beauty") || name.includes("skin") || name.includes("cosmetic")) {
    return "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=600";
  }
  if (name.includes("shoe") || name.includes("footwear") || name.includes("sneaker")) {
    return "https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=600";
  }
  if (name.includes("watch")) {
    return "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600";
  }
  if (name.includes("home") || name.includes("decor") || name.includes("living")) {
    return "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=600";
  }
  if (name.includes("grocer") || name.includes("food") || name.includes("gourmet")) {
    return "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600";
  }
  if (name.includes("access") || name.includes("bag")) {
    return "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=600";
  }
  if (name.includes("sport") || name.includes("fit")) {
    return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600";
  }
  if (name.includes("toy") || name.includes("kid") || name.includes("baby")) {
    return "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?q=80&w=600";
  }
  return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600";
};

// Determines if product should use object-fit: cover vs object-fit: contain
export const isLifestyleProduct = (p) => {
  if (!p) return false;
  const title = (p.title || "").toLowerCase();
  const catName = (p.category?.name || "").toLowerCase();

  // Tech, gadgets, audio, watches, kitchen machines are isolated photography -> contain
  if (
    catName.includes("elect") ||
    catName.includes("watch") ||
    title.includes("watch") ||
    title.includes("headphone") ||
    title.includes("drone") ||
    title.includes("speaker") ||
    title.includes("gadget") ||
    title.includes("smartwatch") ||
    title.includes("espresso") ||
    title.includes("camera")
  ) {
    return false;
  }

  // Apparel, fashion, outdoor, furniture, food -> cover
  if (
    catName.includes("fash") ||
    catName.includes("apparel") ||
    catName.includes("dress") ||
    catName.includes("shirt") ||
    catName.includes("gourmet") ||
    title.includes("dress") ||
    title.includes("blazer") ||
    title.includes("shirt") ||
    title.includes("jacket")
  ) {
    return true;
  }

  return false;
};

// Calculate real discount percentage safely
export const calculateDiscountPercentage = (price, discountPrice) => {
  if (!price || !discountPrice || price <= discountPrice) return null;
  const pct = Math.round(((price - discountPrice) / price) * 100);
  return pct > 0 && pct < 100 ? pct : null;
};

// Sanitize title, images, and pricing for consistent presentation
export const sanitizeProduct = (p) => {
  if (!p) return p;
  const title = p.title || "Product";
  const price = Number(p.price) || 0;
  const discountPrice = p.discountPrice !== undefined && p.discountPrice !== null ? Number(p.discountPrice) : null;

  const imageSrc = getProductImage(p);
  const images = (p.images && p.images.length > 0)
    ? p.images.map(img => (img && img.trim() !== "") ? img : imageSrc)
    : [imageSrc];

  return {
    ...p,
    title,
    price,
    discountPrice,
    thumbnail: imageSrc,
    images: Array.from(new Set([imageSrc, ...images]))
  };
};
