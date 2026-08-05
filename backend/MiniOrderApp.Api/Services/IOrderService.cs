using MiniOrderApp.Api.DTOs;

namespace MiniOrderApp.Api.Services
{
    public enum OrderErrorType
    {
        None,                // Error Codes
        ProductNotFound,     // 404
        InsufficientStock,   // 409
        ValidationError,     // 400
        SystemError          // 500
    }

    public interface IOrderService
    {
        Task<(bool IsSuccess, OrderDto? Order, string? ErrorMessage, OrderErrorType ErrorType)> CreateOrderAsync(OrderCreateRequest request, CancellationToken cancellationToken = default);
        Task<IEnumerable<OrderDto>> GetOrdersAsync();
        Task<OrderDto?> GetOrderByIdAsync(int id);
    }
}
