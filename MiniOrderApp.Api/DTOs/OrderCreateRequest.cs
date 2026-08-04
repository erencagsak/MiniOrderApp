using System.ComponentModel.DataAnnotations;

namespace MiniOrderApp.Api.DTOs
{
    public class OrderCreateRequest
    {
        [Required(ErrorMessage = "Müşteri adı zorunludur.")]
        public string CustomerName { get; set; } = string.Empty;

        public string PricingType { get; set; } = string.Empty;

        [Required]
        [MinLength(1, ErrorMessage = "Sipariş içerisinde en az bir ürün bulunmalıdır.")]
        public List<OrderItemRequest> Items { get; set; } = new();
    }

    public class OrderItemRequest
    {
        public int ProductId { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "Sipariş miktarı sıfırdan büyük olmalıdır.")]
        public int Quantity { get; set; }
    }
}