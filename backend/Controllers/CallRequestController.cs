using Microsoft.AspNetCore.Mvc;
using backend;
using System.Linq;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CallRequestController : ControllerBase
    {
        private readonly AppDbContext _context;
        public CallRequestController(AppDbContext context)
        {
            _context = context;
        }


        [HttpGet]
        public IActionResult GetAll()
        {
            var requests = _context.CallRequests
                .Join(_context.Users,
                      cr => cr.CreatedByUserId,
                      u => u.Id,
                      (cr, u) => new {
                          cr.Id,
                          cr.CustomerId,
                          cr.RequestTypeId,
                          cr.Description,
                          cr.Date,
                          cr.Status,
                          cr.CreatedByUserId,
                          CreatedByUserName = u.Username
                      })
                .ToList();
            return Ok(requests);
        }

        [HttpGet("open")]
        public IActionResult GetOpenRequests()
        {
            var openRequests = _context.CallRequests
                .Where(x => x.Status == 0)
                .Join(_context.Users,
                      cr => cr.CreatedByUserId,
                      u => u.Id,
                      (cr, u) => new {
                          cr.Id,
                          cr.CustomerId,
                          cr.RequestTypeId,
                          cr.Description,
                          cr.Date,
                          cr.Status,
                          cr.CreatedByUserId,
                          CreatedByUserName = u.Username
                      })
                .ToList();
            return Ok(openRequests);
        }

        [HttpPost]
        public IActionResult Post([FromBody] CallRequest request)
        {
            _context.CallRequests.Add(request);
            _context.SaveChanges();
            return Ok();
        }
    }
}
