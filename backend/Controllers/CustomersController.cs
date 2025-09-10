
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]

    public class CustomersController : ControllerBase
    {
        private readonly AppDbContext _context;
        public CustomersController(AppDbContext context)
        {
            _context = context;
        }


        [HttpGet]
        public async Task<ActionResult<IEnumerable<Customer>>> Get()
        {
            return Ok(await _context.Customers.ToListAsync());
        }


        [HttpPost]
        public async Task<ActionResult> Post([FromBody] Customer customer)
        {
            string email = customer.Email?.Trim().ToLower() ?? "";
            string phone = customer.Phone?.Trim() ?? "";

            if (!string.IsNullOrEmpty(email))
            {
                var existing = await _context.Customers.FirstOrDefaultAsync(c => (c.Email ?? "").Trim().ToLower() == email);
                if (existing != null)
                    return BadRequest($"Bu e-posta ile kayıtlı müşteri: {existing.Name}");
            }
            if (!string.IsNullOrEmpty(phone))
            {
                if (phone.Length != 11 || !phone.All(char.IsDigit))
                    return BadRequest("Telefon numarası tam olarak 11 haneli ve sadece rakamlardan oluşmalıdır.");
                var existing = await _context.Customers.FirstOrDefaultAsync(c => (c.Phone ?? "").Trim() == phone);
                if (existing != null)
                    return BadRequest($"Bu telefon numarası ile kayıtlı müşteri: {existing.Name}");
            }

            customer.Email = email;
            customer.Phone = phone;
            _context.Customers.Add(customer);
            await _context.SaveChangesAsync();
            return Ok();
        }


        [HttpPut("{id}")]
        public async Task<ActionResult> Put(int id, [FromBody] Customer updated)
        {
            var customer = await _context.Customers.FindAsync(id);
            if (customer == null) return NotFound();

            string email = updated.Email?.Trim().ToLower() ?? "";
            string phone = updated.Phone?.Trim() ?? "";
            if (!string.IsNullOrEmpty(email) && await _context.Customers.AnyAsync(c => c.Id != id && (c.Email ?? "").Trim().ToLower() == email))
                return BadRequest("Bu e-posta ile kayıtlı bir müşteri zaten var.");
            if (!string.IsNullOrEmpty(phone))
            {
                if (phone.Length != 11 || !phone.All(char.IsDigit))
                    return BadRequest("Telefon numarası tam olarak 11 haneli ve sadece rakamlardan oluşmalıdır.");
                if (await _context.Customers.AnyAsync(c => c.Id != id && (c.Phone ?? "").Trim() == phone))
                    return BadRequest("Bu telefon numarası ile kayıtlı bir müşteri zaten var.");
            }

            customer.Name = updated.Name;
            customer.Email = string.IsNullOrEmpty(email) ? null : email;
            customer.Phone = string.IsNullOrEmpty(phone) ? null : phone;
            await _context.SaveChangesAsync();
            return Ok();
        }


        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var customer = await _context.Customers.FindAsync(id);
            if (customer == null) return NotFound();

            // Müşteriye ait çağrı var mı kontrol et
            bool hasCalls = await _context.Calls.AnyAsync(c => c.CustomerId == id);
            if (hasCalls)
                return BadRequest("Bu müşteriye ait çağrı kaydı bulunduğu için silinemez!");

            _context.Customers.Remove(customer);
            await _context.SaveChangesAsync();
            return Ok();
        }

        // Tüm müşteri kayıtlarını sil (geçici temizlik için)
        [HttpDelete]
        public async Task<ActionResult> DeleteAll()
        {
            _context.Customers.RemoveRange(_context.Customers);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
