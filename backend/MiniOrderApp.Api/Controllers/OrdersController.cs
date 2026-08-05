using Microsoft.AspNetCore.Mvc;
using MiniOrderApp.Api.DTOs;
using MiniOrderApp.Api.Services;

namespace MiniOrderApp.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpPost]
        public async Task<ActionResult<OrderDto>> CreateOrder([FromBody] OrderCreateRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var (isSuccess, order, errorMessage, errorType) = await _orderService.CreateOrderAsync(request);

            if (!isSuccess)
            {
                var (statusCode, title) = errorType switch
                {
                    OrderErrorType.ProductNotFound => (404, "Ürün Bulunamadı"),
                    OrderErrorType.InsufficientStock => (409, "Yetersiz Stok"),
                    OrderErrorType.ValidationError => (400, "Geçersiz İstek"),
                    _ => (500, "Sipariş Oluşturulamadı")
                };

                return Problem(
                    detail: errorMessage ?? "Sipariş oluşturulamadı.",
                    statusCode: statusCode,
                    title: title);
            }

            return CreatedAtAction(nameof(GetOrder), new { id = order!.Id }, order);
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<OrderDto>>> GetOrders()
        {
            var orders = await _orderService.GetOrdersAsync();

            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<OrderDto>> GetOrder(int id)
        {
            var order = await _orderService.GetOrderByIdAsync(id);

            if (order == null) 
            {
                return Problem(detail: $"ID'si {id} olan sipariş bulunamadı.", statusCode: 404, title: "Bulunamadı");
            }

            return Ok(order);
        }
    }
}