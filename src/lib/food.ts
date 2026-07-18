export const getFoodImg = (name: string) => {
  const lowName = name.toLowerCase();
  
  // Specific Indian Category
  if ((lowName.includes("dal") || lowName.includes("dall")) && (lowName.includes("chawal") || lowName.includes("rice"))) {
    return "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=800&auto=format&fit=crop"; // Better Dal-Rice context
  }
  if ((lowName.includes("dal") || lowName.includes("dall")) && (lowName.includes("roti") || lowName.includes("chapati"))) {
    return "https://images.unsplash.com/photo-1626074353765-517a681e40be?q=80&w=800&auto=format&fit=crop"; // Dal Tadka with Roti
  }
  if (lowName.includes("dosa") || lowName.includes("idli") || lowName.includes("vada") || lowName.includes("sambar")) {
    return "https://images.unsplash.com/photo-1589302168068-964664d93dc0?q=80&w=800&auto=format&fit=crop"; // South Indian
  }
  if (lowName.includes("paneer") || lowName.includes("shahi") || lowName.includes("matar") || lowName.includes("palak")) {
    return "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?q=80&w=800&auto=format&fit=crop"; // Paneer Dishes
  }
  if (lowName.includes("biryani") || lowName.includes("pulao") || lowName.includes("fried rice") || lowName.includes("pulao") || lowName.includes("nihari") || lowName.includes("haleem")) {
    return "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=800&auto=format&fit=crop"; // Biryani/Meat dishes
  }
  if (lowName.includes("kadai") || lowName.includes("masala") || lowName.includes("curry") || lowName.includes("thali") || lowName.includes("indian meal") || lowName.includes("karahi")) {
    return "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800&auto=format&fit=crop"; // Indian Curries/Meals
  }

  // Common Breads
  if (lowName.includes("roti") || lowName.includes("naan") || lowName.includes("bread") || lowName.includes("paratha")) {
    return "https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=800&auto=format&fit=crop";
  }

  // Western & Others
  if (lowName.includes("apple")) {
    return "https://images.unsplash.com/photo-1560806887-1e4cd0b6bcd6?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("banana")) {
    return "https://images.unsplash.com/photo-1571771894821-ad996211fdf4?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("egg")) {
    return "https://images.unsplash.com/photo-1504387828636-abeb50778c0c?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("chicken")) {
    return "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("coffee") || lowName.includes("tea") || lowName.includes("drink")) {
    return "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("burger") || lowName.includes("sandwich") || lowName.includes("wrap")) {
    return "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("pizza")) {
    return "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("salad") || lowName.includes("green") || lowName.includes("veg")) {
    return "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("fruit") || lowName.includes("smoothie") || lowName.includes("berry") || lowName.includes("yogurt")) {
    return "https://images.unsplash.com/photo-1505253716362-af11885a0640?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("chicken") || lowName.includes("meat") || lowName.includes("steak") || lowName.includes("protein")) {
    return "https://images.unsplash.com/photo-1532550907401-aefe2f0ec405?q=80&w=800&auto=format&fit=crop";
  }
  if (lowName.includes("pasta") || lowName.includes("noodle") || lowName.includes("spaghetti")) {
    return "https://images.unsplash.com/photo-1473093226795-af9932fe5856?q=80&w=800&auto=format&fit=crop";
  }
  
  // High-quality generic fallback
  return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop";
};
