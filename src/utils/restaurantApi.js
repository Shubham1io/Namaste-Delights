const priceFor = (id) => 150 + id * 5; // stable fake price in rupees

export const fetchRestaurants = async () => {
  const res = await fetch("https://dummyjson.com/recipes?limit=50");
  if (!res.ok) throw new Error("Failed to load restaurants");
  const { recipes } = await res.json();

  return recipes.map((r) => ({
    info: {
      id: String(r.id),
      name: r.name,
      cloudinaryImageId: r.image, // already a full URL
      cuisines: [r.cuisine, ...(r.tags || [])],
      avgRating: r.rating,
      costForTwo: `₹${200 + r.id * 10} for two`,
      sla: { deliveryTime: r.prepTimeMinutes + r.cookTimeMinutes },
      

      // extra fields for AI search (existing components ignore them)
      cuisine: r.cuisine,
      mealType: r.mealType || [],
      tags: r.tags || [],
      difficulty: r.difficulty,
      costNum: 200 + r.id * 10, // same number the card shows as "cost for two"

      
    },
  }));
};

const toMenuItem = (r) => ({
  card: {
    info: {
      id: String(r.id),
      name: r.name,
      price: priceFor(r.id) * 100,
      defaultPrice: priceFor(r.id) * 100,
      description: `${r.cuisine} • ${r.difficulty} • ${r.prepTimeMinutes + r.cookTimeMinutes} min`,
      imageId: r.image,
      ratings: { aggregatedRating: { rating: r.rating } },
    },
  },
});

export const fetchMenu = async (id) => {
  const [oneRes, allRes] = await Promise.all([
    fetch(`https://dummyjson.com/recipes/${id}`),
    fetch("https://dummyjson.com/recipes?limit=50"),
  ]);
  if (!oneRes.ok) throw new Error("Dish not found");

  const dish = await oneRes.json();
  const { recipes } = await allRes.json();

  const sameCuisine = recipes.filter((r) => r.cuisine === dish.cuisine);
  const topRated = [...recipes].sort((a, b) => b.rating - a.rating).slice(0, 6);

  return {
    info: {
      name: dish.name,
      cuisines: [dish.cuisine, ...(dish.tags || [])],
      costForTwo: `₹${200 + dish.id * 10} for two`,
    },
    categories: [
      { title: `More ${dish.cuisine} dishes`, itemCards: sameCuisine.map(toMenuItem) },
      { title: "Top rated", itemCards: topRated.map(toMenuItem) },
    ],
  };
};