using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging.Abstractions;
using MiniOrderApp.Api.Data;
using MiniOrderApp.Api.DTOs;
using MiniOrderApp.Api.Entities;
using MiniOrderApp.Api.Services;

namespace MiniOrderApp.Tests
{
    public class OrderServiceTests : IDisposable
    {
        private readonly SqliteConnection _connection;
        private readonly AppDbContext _context;
        private readonly IMemoryCache _cache;
        private readonly OrderService _orderService;

        public OrderServiceTests()
        {
            _connection = new SqliteConnection("DataSource=:memory:");

            _connection.Open();

            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseSqlite(_connection)
                .Options;

            _context = new AppDbContext(options);

            _context.Database.EnsureCreated();

            _cache = new MemoryCache(new MemoryCacheOptions());

            _orderService = new OrderService(_context, _cache, NullLogger<OrderService>.Instance);

            SeedTestData();
        }

        private void SeedTestData()
        {
            _context.Products.RemoveRange(_context.Products);
            _context.SaveChanges();

            _context.Products.Add(new Product
            {
                Id = 1,
                StockCode = "TEST-01",
                Name = "Test Mouse",
                Price = 500m,
                StockQuantity = 10
            });
            _context.SaveChanges();
        }

        [Fact]
        public async Task CreateOrder_ShouldFail_WhenStockIsInsufficient()
        {
            var request = new OrderCreateRequest
            {
                CustomerName = "Eren",
                PricingType = "Retail",
                Items = new List<OrderItemRequest>
                {
                    new OrderItemRequest { ProductId = 1, Quantity = 15 }
                }
            };

            var (isSuccess, order, errorMessage, errorType) = await _orderService.CreateOrderAsync(request, TestContext.Current.CancellationToken);

            Assert.False(isSuccess);
            Assert.Null(order);
            Assert.Contains("yeterli stok yok", errorMessage);
            Assert.Equal(OrderErrorType.InsufficientStock, errorType);
        }

        [Fact]
        public async Task CreateOrder_ShouldSucceed_AndDecreaseStock_WhenValidRequest()
        {
            var request = new OrderCreateRequest
            {
                CustomerName = "Eren",
                PricingType = "Retail",
                Items = new List<OrderItemRequest>
                {
                    new OrderItemRequest { ProductId = 1, Quantity = 3 }
                }
            };

            var (isSuccess, order, errorMessage, errorType) = await _orderService.CreateOrderAsync(request, TestContext.Current.CancellationToken);

            Assert.True(isSuccess);
            Assert.NotNull(order);
            Assert.Null(errorMessage);

            var product = await _context.Products.FindAsync(new object[] { 1 }, TestContext.Current.CancellationToken);

            Assert.Equal(7, product!.StockQuantity);
        }

        [Fact]
        public async Task CreateOrder_ShouldMergeQuantities_WhenSameProductSentTwice()
        {
            var request = new OrderCreateRequest
            {
                CustomerName = "Eren",
                PricingType = "Retail",
                Items = new List<OrderItemRequest>
                {
                    new OrderItemRequest { ProductId = 1, Quantity = 3 },
                    new OrderItemRequest { ProductId = 1, Quantity = 4 }
                }
            };

            var (isSuccess, order, errorMessage, errorType) = await _orderService.CreateOrderAsync(request, TestContext.Current.CancellationToken);

            Assert.True(isSuccess);
            Assert.NotNull(order);
            Assert.Single(order!.Items);
            Assert.Equal(7, order.Items[0].Quantity);

            var product = await _context.Products.FindAsync(new object[] { 1 }, TestContext.Current.CancellationToken);

            Assert.Equal(3, product!.StockQuantity);
        }

        [Fact]
        public async Task CreateOrder_ShouldNotDecreaseAnyStock_WhenOneItemHasInsufficientStock()
        {
            _context.Products.Add(new Product
            {
                Id = 2,
                StockCode = "TEST-02",
                Name = "Test Keyboard",
                Price = 1000m,
                StockQuantity = 2
            });
            _context.SaveChanges();

            var request = new OrderCreateRequest
            {
                CustomerName = "Eren",
                PricingType = "Retail",
                Items = new List<OrderItemRequest>
                {
                    new OrderItemRequest { ProductId = 1, Quantity = 3 },
                    new OrderItemRequest { ProductId = 2, Quantity = 5 }
                }
            };

            var (isSuccess, order, errorMessage, errorType) = await _orderService.CreateOrderAsync(request, TestContext.Current.CancellationToken);

            Assert.False(isSuccess);
            Assert.Null(order);

            var product1 = await _context.Products.FindAsync(new object[] { 1 }, TestContext.Current.CancellationToken);
            var product2 = await _context.Products.FindAsync(new object[] { 2 }, TestContext.Current.CancellationToken);

            Assert.Equal(10, product1!.StockQuantity);
            Assert.Equal(2, product2!.StockQuantity);
        }

        public void Dispose()
        {
            _connection.Close();
            _context.Dispose();
            _cache.Dispose();
        }
    }
}