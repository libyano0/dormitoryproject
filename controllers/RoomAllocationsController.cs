using DormitoryManagement.Data;
using DormitoryManagement.Models;
using DormitoryManagement.ViewModels;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using Microsoft.AspNetCore.Authorization;

namespace DormitoryManagement.Controllers
{
    [Authorize]
    public class RoomAllocationsController : Controller
    {
        private readonly ApplicationDbContext _context;

        public RoomAllocationsController(ApplicationDbContext context)
        {
            _context = context;
        }

        public IActionResult Index()
        {
            var allocations = _context.RoomAllocations
                .Include(a => a.Student)
                .Include(a => a.Room)
                .ThenInclude(r => r!.Dormitory)
                .OrderByDescending(a => a.StartDate)
                .ToList();

            return View(allocations);
        }

        public IActionResult Create()
        {
            var vm = new RoomAllocationCreateViewModel();
            LoadDropdowns(vm);
            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(RoomAllocationCreateViewModel vm)
        {
            ValidateAllocation(vm);

            if (!ModelState.IsValid)
            {
                LoadDropdowns(vm);
                return View(vm);
            }

            var allocation = new RoomAllocation
            {
                StudentID = vm.StudentID,
                RoomID = vm.RoomID,
                StartDate = vm.StartDate,
                EndDate = vm.EndDate
            };

            _context.RoomAllocations.Add(allocation);
            var room = _context.Rooms.First(r => r.RoomID == vm.RoomID);
            room.Status = "Occupied";
            _context.SaveChanges();

            return RedirectToAction(nameof(Index));
        }

        private void LoadDropdowns(RoomAllocationCreateViewModel vm)
        {
            var occupiedRoomIds = _context.RoomAllocations
                .Where(a => a.EndDate == null)
                .Select(a => a.RoomID);

            vm.Students = _context.Students
                .OrderBy(s => s.FirstName)
                .Select(s => new SelectListItem
                {
                    Value = s.StudentID.ToString(),
                    Text = $"{s.StudentID} - {s.FirstName}"
                })
                .ToList();

            vm.Rooms = _context.Rooms
                .Include(r => r.Dormitory)
                .Where(r => !occupiedRoomIds.Contains(r.RoomID))
                .OrderBy(r => r.RoomNumber)
                .Select(r => new SelectListItem
                {
                    Value = r.RoomID.ToString(),
                    Text = $"{r.RoomNumber} - {r.Status} - {r.Dormitory!.DormitoryName}"
                })
                .ToList();
        }

        private void ValidateAllocation(RoomAllocationCreateViewModel vm)
        {
            var studentExists = _context.Students.Any(s => s.StudentID == vm.StudentID);
            if (!studentExists)
            {
                ModelState.AddModelError("StudentID", "Selected student does not exist.");
            }

            var room = _context.Rooms.FirstOrDefault(r => r.RoomID == vm.RoomID);
            if (room == null)
            {
                ModelState.AddModelError("RoomID", "Selected room does not exist.");
            }
            else if (!string.Equals(room.Status, "Available", StringComparison.OrdinalIgnoreCase))
            {
                ModelState.AddModelError("RoomID", "Selected room is not available.");
            }

            var studentAlreadyAllocated = _context.RoomAllocations
                .Any(a => a.StudentID == vm.StudentID && a.EndDate == null);

            if (studentAlreadyAllocated)
            {
                ModelState.AddModelError("", "This student is already allocated to an active room.");
            }

            var roomAlreadyOccupied = _context.RoomAllocations
                .Any(a => a.RoomID == vm.RoomID && a.EndDate == null);

            if (roomAlreadyOccupied)
            {
                ModelState.AddModelError("", "This room already has an active allocation.");
            }

            if (vm.EndDate.HasValue && vm.EndDate.Value < vm.StartDate)
            {
                ModelState.AddModelError("EndDate", "End date cannot be earlier than start date.");
            }
        }
    }
}
