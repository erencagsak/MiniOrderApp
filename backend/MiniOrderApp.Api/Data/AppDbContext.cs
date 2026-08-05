using Microsoft.EntityFrameworkCore;
using MiniOrderApp.Api.Entities;

namespace MiniOrderApp.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options){}

        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Product>(entity =>
            {
                // Unique stock code
                entity.HasIndex(p => p.StockCode).IsUnique();

                // Price and stock quantity can't be negative
                entity.ToTable(t =>
                {
                    t.HasCheckConstraint("CK_Product_Price_NotNegative", "\"Price\" >= 0");
                    t.HasCheckConstraint("CK_Product_StockQuantity_NotNegative", "\"StockQuantity\" >= 0");
                });
            });

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.Items)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany()
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // 5 Products
            modelBuilder.Entity<Product>().HasData(
                new Product { Id = 1, StockCode = "KB-001", Name = "Mechanical Keyboard", Price = 1500.00m, StockQuantity = 50 },
                new Product { Id = 2, StockCode = "MS-002", Name = "Wireless Mouse", Price = 850.50m, StockQuantity = 120 },
                new Product { Id = 3, StockCode = "MN-003", Name = "27 inch Monitor", Price = 6500.00m, StockQuantity = 30 },
                new Product { Id = 4, StockCode = "HS-004", Name = "Gaming Headset", Price = 1200.00m, StockQuantity = 45 },
                new Product { Id = 5, StockCode = "MP-005", Name = "RGB Mousepad", Price = 250.00m, StockQuantity = 200 }
            );
        }
    }
}