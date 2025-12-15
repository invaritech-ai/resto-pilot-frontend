import RestaurantDashboardClient from "./restaurant-dashboard-client";

export default async function RestaurantDashboardPage({
  params,
}: {
  params: Promise<{ restaurantId: string }>;
}) {
  const { restaurantId } = await params;
  return <RestaurantDashboardClient restaurantId={restaurantId} />;
}

