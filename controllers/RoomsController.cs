using DormitoryManagement.Data;
using DormitoryManagement.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using Microsoft.AspNetCore.Authorization;

namespace DormitoryManagement.Controllers
{
    [Authorize]
    public class RoomsController : Controller
    {
        private readonly ApplicationDbContext _context;

        public RoomsController(ApplicationDbContext context)
        {
            _context = context;
        }

        public IActionResult Index()
        {
            var rooms = _context.Rooms
                .Include(r => r.Dormitory)
                .OrderBy(r => r.RoomID)
                .ToList();

            return View(rooms);
        }

        public IActionResult Create()
        {
            ViewBag.Dormitories = new SelectList(
                _context.Dormitories.ToList(),
                "DormitoryID",
                "DormitoryName"
            );

            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(Room room)
        {
            room.RoomNumber = room.RoomNumber?.Trim() ?? string.Empty;
            room.Status = string.IsNullOrWhiteSpace(room.Status) ? "Available" : room.Status.Trim();

            if (_context.Rooms.Any(r => r.DormitoryID == room.DormitoryID && r.RoomNumber == room.RoomNumber))
            {
                ModelState.AddModelError("RoomNumber", "Room number already exists in this dormitory.");
            }

            if (!ModelState.IsValid)
            {
                ViewBag.Dormitories = new SelectList(
                    _context.Dormitories.ToList(),
                    "DormitoryID",
                    "DormitoryName"
                );

                return View(room);
            }

            _context.Rooms.Add(room);
            _context.SaveChanges();

            return RedirectToAction(nameof(Index));
        }
    }
}
