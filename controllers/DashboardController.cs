using DormitoryManagement.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Linq;

namespace DormitoryManagement.Controllers
{
    [Authorize]
    public class DashboardController : Controller
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        public IActionResult Index()
        {
            ViewBag.StudentCount = _context.Students.Count();
            ViewBag.RoomCount = _context.Rooms.Count();
            ViewBag.AllocationCount = _context.RoomAllocations.Count();

            return View();
        }
    }
}