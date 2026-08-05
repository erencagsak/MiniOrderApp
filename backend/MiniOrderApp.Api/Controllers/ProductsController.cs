using Microsoft.AspNetCore.Mvc;
using MiniOrderApp.Api.DTOs;
using MiniOrderApp.Api.Services;

namespace MiniOrderApp.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetProducts([FromQuery] string? search)
        {
            var products = await _productService.GetProductsAsync(search);

            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ProductDto>> GetProduct(int id)
        {
            var product = await _productService.GetProductByIdAsync(id);

            if (product == null)
            {
                return Problem(detail: $"ID'si {id} olan ürün bulunamadı.", statusCode: 404, title: "Bulunamadı");
            }

            return Ok(product);
        }
    }
}