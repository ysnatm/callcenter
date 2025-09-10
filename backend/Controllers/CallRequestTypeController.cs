using Microsoft.AspNetCore.Mvc;
using backend;
using System.Linq;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CallRequestTypeController : ControllerBase
    {
        private readonly AppDbContext _context;
        public CallRequestTypeController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            var types = _context.CallRequestTypes.ToList();
            return Ok(types);
        }
    }
}
