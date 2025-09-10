

using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]

    public class CallsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public CallsController(AppDbContext context)
        {
            _context = context;
        }


        [HttpGet("last5")]
        public async Task<ActionResult> GetLast5()
        {
            var sql = @"
                SELECT TOP(5)
                    c.Id,
                    c.Subject,
                    c.Description,
                    c.Date,
                    c.CustomerId,
                    c.CallRequestId,
                    COALESCE(
                        (SELECT cust.Name
                         FROM CallRequests r
                         JOIN Customers cust ON r.CustomerId = cust.Id
                         WHERE r.Id = c.CallRequestId),
                        (SELECT cust.Name
                         FROM Customers cust
                         WHERE cust.Id = c.CustomerId)
                    ) AS CustomerName
                FROM Calls c
                ORDER BY c.Id DESC
            ";
            var last5 = await _context.Set<LastCallDto>().FromSqlRaw(sql).ToListAsync();
            return Ok(last5);
        }


        [HttpGet]
        public async Task<ActionResult> Get()
        {
            var sql = @"
                SELECT 
                    c.Id,
                    c.Subject,
                    c.Description,
                    c.Date,
                    c.CustomerId,
                    c.CallRequestId,
                    COALESCE(
                        (SELECT cust.Name
                         FROM CallRequests r
                         JOIN Customers cust ON r.CustomerId = cust.Id
                         WHERE r.Id = c.CallRequestId),
                        (SELECT cust.Name
                         FROM Customers cust
                         WHERE cust.Id = c.CustomerId)
                    ) AS CustomerName
                FROM Calls c
                ORDER BY c.Id DESC
            ";
            var all = await _context.Set<LastCallDto>().FromSqlRaw(sql).ToListAsync();
            return Ok(all);
        }


        [HttpPost]
        public async Task<ActionResult> Post([FromBody] CallRecord call)
        {
            if (call.CreatedByUserId == 0)
            {
                return BadRequest("Kullanıcı oturumu bulunamadı!");
            }
            _context.Calls.Add(call);
            // Eğer çağrı bir talebe bağlıysa, ilgili talebin status'unu 1 yap
            if (call.CallRequestId.HasValue)
            {
                var request = await _context.CallRequests.FindAsync(call.CallRequestId.Value);
                if (request != null)
                {
                    request.Status = 1;
                }
            }
            await _context.SaveChangesAsync();
            return Ok();
        }


        [HttpPut("{id}")]
        public async Task<ActionResult> Put(int id, [FromBody] CallRecord updated)
        {
            var call = await _context.Calls.FindAsync(id);
            if (call == null) return NotFound();
            call.CustomerId = updated.CustomerId;
            call.Subject = updated.Subject;
            call.Description = updated.Description;
            call.Date = updated.Date;
            await _context.SaveChangesAsync();
            return Ok();
        }


        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var call = await _context.Calls.FindAsync(id);
            if (call == null) return NotFound();
            _context.Calls.Remove(call);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
