using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using MiniOrderApp.Api.Data;
using MiniOrderApp.Api.DTOs;
using MiniOrderApp.Api.Entities;

namespace MiniOrderApp.Api.Services
{
    public class OrderService : IOrderService
    {
        private readonly AppDbContext _context;
        private readonly IMemoryCache _cache;
        private readonly ILogger<OrderService> _logger;
        private const string ProductsCacheKey = "AllProductsList";

        public OrderService(AppDbContext context, IMemoryCache cache, ILogger<OrderService> logger)
        {
            _context = context;
            _cache = cache;
            _logger = logger;
        }

        public async Task<(bool IsSuccess, OrderDto? Order, string? ErrorMessage, OrderErrorType ErrorType)> CreateOrderAsync(OrderCreateRequest request, CancellationToken cancellationToken = default)
        {
            var groupedItems = request.Items
                .GroupBy(i => i.ProductId)
                .Select(g => new { ProductId = g.Key, Quantity = g.Sum(i => i.Quantity) })
                .ToList();

            var productCache = new Dictionary<int, Product>();
            foreach (var itemRequest in groupedItems)
            {
                var product = await _context.Products.FindAsync(new object[] { itemRequest.ProductId }, cancellationToken);

                if (product == null) 
                {
                    return (false, null, $"Ürün bulunamadı (ID: {itemRequest.ProductId})", OrderErrorType.ProductNotFound);
                }

                if (product.StockQuantity < itemRequest.Quantity)
                {
                    return (false, null, $"'{product.Name}' için yeterli stok yok. Mevcut stok: {product.StockQuantity}", OrderErrorType.InsufficientStock);
                } 

                productCache[itemRequest.ProductId] = product;
            }

            using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                var order = new Order
                {
                    CustomerName = request.CustomerName,
                    PricingType = request.PricingType,
                    OrderDate = DateTime.UtcNow
                };

                decimal totalAmount = 0;
                var processedItems = new List<(OrderItem Item, string ProductName)>();

                foreach (var itemRequest in groupedItems)
                {
                    var product = productCache[itemRequest.ProductId];

                    decimal unitPrice = product.Price;
                    if (!string.IsNullOrEmpty(request.PricingType) && request.PricingType.Equals("Bulk", StringComparison.OrdinalIgnoreCase) && itemRequest.Quantity >= 5)
                    {
                        unitPrice = unitPrice * 0.90m;
                    }

                    var orderItem = new OrderItem
                    {
                        ProductId = product.Id,
                        Quantity = itemRequest.Quantity,
                        UnitPrice = unitPrice
                    };

                    order.Items.Add(orderItem);
                    totalAmount += (itemRequest.Quantity * unitPrice);

                    product.StockQuantity -= itemRequest.Quantity;
                    processedItems.Add((orderItem, product.Name));
                }

                order.TotalAmount = totalAmount;

                _context.Orders.Add(order);
                await _context.SaveChangesAsync(cancellationToken);

                await transaction.CommitAsync(cancellationToken);

                _cache.Remove(ProductsCacheKey);

                var resultDto = new OrderDto
                {
                    Id = order.Id,
                    CustomerName = order.CustomerName,
                    PricingType = order.PricingType,
                    OrderDate = order.OrderDate,
                    TotalAmount = order.TotalAmount,
                    Items = processedItems.Select(pi => new OrderItemDto
                    {
                        ProductId = pi.Item.ProductId,
                        ProductName = pi.ProductName,
                        Quantity = pi.Item.Quantity,
                        UnitPrice = pi.Item.UnitPrice
                    }).ToList()
                };

                return (true, resultDto, null, OrderErrorType.None);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Sipariş oluşturulurken hata meydana geldi.");

                await transaction.RollbackAsync(cancellationToken);

                return (false, null, "Sipariş oluşturulurken beklenmeyen bir sistem hatası oluştu.", OrderErrorType.SystemError);
            }
        }

        public async Task<IEnumerable<OrderDto>> GetOrdersAsync()
        {
            return await _context.Orders
                .Include(o => o.Items)
                .ThenInclude(i => i.Product)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new OrderDto
                {
                    Id = o.Id,
                    CustomerName = o.CustomerName,
                    PricingType = o.PricingType,
                    OrderDate = o.OrderDate,
                    TotalAmount = o.TotalAmount,
                    Items = o.Items.Select(i => new OrderItemDto
                    {
                        ProductId = i.ProductId,
                        ProductName = i.Product.Name,
                        Quantity = i.Quantity,
                        UnitPrice = i.UnitPrice
                    }).ToList()
                }).ToListAsync();
        }

        public async Task<OrderDto?> GetOrderByIdAsync(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null) return null;

            return new OrderDto
            {
                Id = order.Id,
                CustomerName = order.CustomerName,
                PricingType = order.PricingType,
                OrderDate = order.OrderDate,
                TotalAmount = order.TotalAmount,
                Items = order.Items.Select(i => new OrderItemDto
                {
                    ProductId = i.ProductId,
                    ProductName = i.Product.Name,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice
                }).ToList()
            };
        }
    }
}