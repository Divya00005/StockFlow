import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper to generate a sequence of UTC dates (YYYY-MM-DD)
function generateDateSeries(startDate, endDate) {
  const dates = [];
  let currentDate = new Date(startDate);
  currentDate.setUTCHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setUTCHours(0, 0, 0, 0);

  while (currentDate <= end) {
    dates.push(currentDate.toISOString().split('T')[0]);
    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }
  return dates;
}

export const getDashboardAnalytics = async (userId, range) => {
  // Determine date bounds (UTC)
  let startDate = new Date();
  const endDate = new Date(); // now
  
  if (range === '7d') {
    startDate.setUTCDate(startDate.getUTCDate() - 6);
  } else if (range === '30d') {
    startDate.setUTCDate(startDate.getUTCDate() - 29);
  } else if (range === '90d') {
    startDate.setUTCDate(startDate.getUTCDate() - 89);
  } else if (range === 'all') {
    // Arbitrary past date to cover everything
    startDate = new Date('2000-01-01T00:00:00Z');
  }

  // Set to start of day UTC
  if (range !== 'all') {
    startDate.setUTCHours(0, 0, 0, 0);
  }

  // ─── 1. Summary Metrics ──────────────────────────────────────────────────────

  // Products (not date bound)
  const totalProducts = await prisma.product.count({ where: { userId } });
  
  const stockAgg = await prisma.product.aggregate({
    where: { userId },
    _sum: { stock: true }
  });
  const totalUnitsInStock = stockAgg._sum.stock || 0;

  // Since Prisma can't directly compare columns like `stock <= lowStockThreshold` 
  // without raw SQL, we will fetch the products and filter in JS.
  const products = await prisma.product.findMany({
    where: { userId },
    select: { stock: true, lowStockThreshold: true }
  });

  let lowStockCount = 0;
  let outOfStockCount = 0;
  for (const p of products) {
    if (p.stock === 0) outOfStockCount++;
    else if (p.stock > 0 && p.stock <= p.lowStockThreshold) lowStockCount++;
  }

  // Orders Summary (Date bound, Active only)
  const activeOrderFilter = {
    userId,
    status: { not: 'CANCELLED' },
    createdAt: { gte: startDate, lte: endDate }
  };

  const totalOrders = await prisma.order.count({ where: activeOrderFilter });
  
  const revenueAgg = await prisma.order.aggregate({
    where: activeOrderFilter,
    _sum: { subtotal: true }
  });
  const totalRevenue = Number(revenueAgg._sum.subtotal || 0);

  // ─── 2. Best Selling Products ────────────────────────────────────────────────
  
  const bestSellersGroup = await prisma.orderItem.groupBy({
    by: ['productId'],
    where: {
      order: activeOrderFilter
    },
    _sum: {
      quantity: true,
      lineTotal: true
    },
    orderBy: {
      _sum: { quantity: 'desc' }
    },
    take: 5
  });

  const bestSellingProducts = [];
  for (const group of bestSellersGroup) {
    const p = await prisma.product.findUnique({
      where: { id: group.productId },
      select: { name: true, sku: true }
    });
    if (p) {
      bestSellingProducts.push({
        productId: group.productId,
        productName: p.name,
        sku: p.sku,
        totalQuantitySold: group._sum.quantity || 0,
        revenue: Number(group._sum.lineTotal || 0)
      });
    }
  }

  // ─── 3. Revenue By Category ──────────────────────────────────────────────────
  
  const orderItems = await prisma.orderItem.findMany({
    where: { order: activeOrderFilter },
    select: {
      lineTotal: true,
      product: { select: { category: true } }
    }
  });

  const categoryMap = {};
  for (const item of orderItems) {
    const cat = item.product?.category || 'Uncategorized';
    categoryMap[cat] = (categoryMap[cat] || 0) + Number(item.lineTotal);
  }

  const revenueByCategory = Object.entries(categoryMap)
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue);

  // ─── 4. Trends (Volume & Revenue) ────────────────────────────────────────────

  const ordersForTrends = await prisma.order.findMany({
    where: activeOrderFilter,
    select: { createdAt: true, subtotal: true }
  });

  const dateSeries = range === 'all' ? [] : generateDateSeries(startDate, endDate);
  
  const trendMap = {};
  if (range !== 'all') {
    for (const d of dateSeries) {
      trendMap[d] = { date: d, orders: 0, revenue: 0 };
    }
  }

  for (const order of ordersForTrends) {
    const d = order.createdAt.toISOString().split('T')[0];
    if (!trendMap[d]) {
      trendMap[d] = { date: d, orders: 0, revenue: 0 };
    }
    trendMap[d].orders += 1;
    trendMap[d].revenue += Number(order.subtotal);
  }

  const sortedDates = Object.keys(trendMap).sort();
  const orderVolumeTrend = sortedDates.map(d => ({ date: d, orders: trendMap[d].orders }));
  const revenueTrend = sortedDates.map(d => ({ date: d, revenue: trendMap[d].revenue }));

  // ─── 5. Status Distribution ──────────────────────────────────────────────────
  
  const statusFilter = {
    userId,
    createdAt: { gte: startDate, lte: endDate }
  };

  const statusGroup = await prisma.order.groupBy({
    by: ['status'],
    where: statusFilter,
    _count: { _all: true }
  });

  const allStatuses = ['PLACED', 'CONFIRMED', 'PICKED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  const statusCounts = {};
  allStatuses.forEach(s => statusCounts[s] = 0);
  
  statusGroup.forEach(g => {
    statusCounts[g.status] = g._count._all;
  });

  const orderStatusDistribution = allStatuses.map(status => ({
    status,
    count: statusCounts[status]
  }));

  // ─── 6. Recent Orders ────────────────────────────────────────────────────────
  
  const recentOrdersRaw = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      _count: { select: { items: true } }
    }
  });

  const recentOrders = recentOrdersRaw.map(o => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    status: o.status,
    subtotal: Number(o.subtotal),
    createdAt: o.createdAt,
    itemsCount: o._count.items
  }));

  return {
    range,
    summary: {
      totalRevenue,
      totalOrders,
      totalProducts,
      totalUnitsInStock,
      lowStockCount,
      outOfStockCount
    },
    bestSellingProducts,
    revenueByCategory,
    orderVolumeTrend,
    revenueTrend,
    orderStatusDistribution,
    recentOrders
  };
};
