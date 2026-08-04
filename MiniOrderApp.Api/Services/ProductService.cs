using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using MiniOrderApp.Api.Data;
using MiniOrderApp.Api.DTOs;

namespace MiniOrderApp.Api.Services
{
    public class ProductService : IProductService
    {
        private readonly AppDbContext _context;
        private readonly IMemoryCache _cache;

        private const string ProductsCacheKey = "AllProductsList";

        public ProductService(AppDbContext context, IMemoryCache cache)
        {
            _context = context;
            _cache = cache;
        }

        public async Task<IEnumerable<ProductDto>> GetProductsAsync(string? search)
        {
            if (!_cache.TryGetValue(ProductsCacheKey, out List<ProductDto>? products))
            {
                products = await _context.Products
                    .Select(p => new ProductDto
                    {
                        Id = p.Id,
                        StockCode = p.StockCode,
                        Name = p.Name,
                        Price = p.Price,
                        StockQuantity = p.StockQuantity
                    }).ToListAsync();

                var cacheEntryOptions = new MemoryCacheEntryOptions()
                    .SetSlidingExpiration(TimeSpan.FromMinutes(10))
                    .SetAbsoluteExpiration(TimeSpan.FromHours(1));

                _cache.Set(ProductsCacheKey, products, cacheEntryOptions);
            }

            if (!string.IsNullOrWhiteSpace(search) && products != null)
            {
                search = search.ToLowerInvariant();

                return products.Where(p =>
                    p.Name.ToLowerInvariant().Contains(search) ||
                    p.StockCode.ToLowerInvariant().Contains(search)).ToList();
            }

            return products ?? new List<ProductDto>();
        }

        public async Task<ProductDto?> GetProductByIdAsync(int id)
        {
            var products = await GetProductsAsync(null);

            return products.FirstOrDefault(p => p.Id == id);
        }
    }
}