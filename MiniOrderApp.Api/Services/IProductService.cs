using MiniOrderApp.Api.DTOs;

namespace MiniOrderApp.Api.Services
{
    public interface IProductService
    {
        Task<IEnumerable<ProductDto>> GetProductsAsync(string? search);
        Task<ProductDto?> GetProductByIdAsync(int id);
    }
}