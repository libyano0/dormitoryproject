using DormitoryManagement.Data;
using DormitoryManagement.Models;
using Microsoft.AspNetCore.Mvc;
using System.Linq;
using Microsoft.AspNetCore.Authorization;

namespace DormitoryManagement.Controllers
{
    [Authorize]
    public class DormitoriesController : Controller
    {
        private readonly ApplicationDbContext _context;

        public DormitoriesController(ApplicationDbContext context)
        {
            _context = context;
        }

        public IActionResult Index()
        {
            var dormitories = _context.Dormitories
                .OrderBy(d => d.DormitoryID)
                .ToList();

            return View(dormitories);
        }

        public IActionResult Create()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(Dormitory dormitory)
        {
            dormitory.DormitoryName = dormitory.DormitoryName?.Trim() ?? string.Empty;

            if (_context.Dormitories.Any(d => d.DormitoryName == dormitory.DormitoryName))
            {
                ModelState.AddModelError("DormitoryName", "Dormitory name already exists.");
            }

            if (!ModelState.IsValid)
            {
                return View(dormitory);
            }

            _context.Dormitories.Add(dormitory);
            _context.SaveChanges();

            return RedirectToAction(nameof(Index));
        }
    }
}
