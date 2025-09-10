
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace backend
{
    public class LastCallDto
    {
        public int Id { get; set; }
        public string Subject { get; set; }
        public string Description { get; set; }
        public DateTime Date { get; set; }
        public int CustomerId { get; set; }
        public int? CallRequestId { get; set; }
        public string CustomerName { get; set; }
    }

    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Customer> Customers { get; set; }
        public DbSet<CallRecord> Calls { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<CallRequestType> CallRequestTypes { get; set; }
        public DbSet<CallRequest> CallRequests { get; set; }
        public DbSet<LastCallDto> LastCallDtos { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<User>().HasData(new User { Id = 1, Username = "admin", Password = "1234" });
            modelBuilder.Entity<CallRequest>().Property(c => c.Status).HasDefaultValue(0);
            modelBuilder.Entity<LastCallDto>().HasNoKey().ToView(null);
        }
    }

    public class User
    {
        public int Id { get; set; }
        public string Username { get; set; }
        public string Password { get; set; }
    }

    public class CallRequestType
    {
        public int Id { get; set; }
        public string RequestTypeName { get; set; }
    }

    public class CallRequest
    {
    public int Id { get; set; }
    [Required]
    public int CustomerId { get; set; }
    [Required]
    public int RequestTypeId { get; set; } // Konu artık ID ile tutulacak
    [Required]
    public string Description { get; set; }
    public DateTime Date { get; set; }
    public int Status { get; set; } = 0; // 0: açık, 1: kapalı
    public int CreatedByUserId { get; set; } // Kaydı oluşturan kullanıcı
    }

    public class Customer
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
    }

    public class CallRecord
    {
    public int Id { get; set; }

    [Required]
    public int CustomerId { get; set; }

    public int? CallRequestId { get; set; } // İlişkili çağrı talebi (opsiyonel)

    [Required]
    public string Subject { get; set; }

    [Required]
    public string Description { get; set; }

    public DateTime Date { get; set; }

    public int CreatedByUserId { get; set; } // Çağrıyı oluşturan kullanıcı
    }
}
