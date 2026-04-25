using DormitoryManagement.Data;
using DormitoryManagement.Models;
using Microsoft.AspNetCore.Mvc;
using System.Linq;
using Microsoft.AspNetCore.Authorization;

namespace DormitoryManagement.Controllers
{
    [Authorize]
    public class StudentsController : Controller
    {
        private readonly ApplicationDbContext _context;

        public StudentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        public IActionResult Index()
        {
            var students = _context.Students
                .OrderBy(s => s.StudentID)
                .ToList();

            return View(students);
        }

        public IActionResult Create()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(Student student)
        {
            student.FirstName = student.FirstName?.Trim() ?? string.Empty;
            student.Registration = student.Registration?.Trim();
            student.RegistrationNumber = student.RegistrationNumber?.Trim();

            if (!string.IsNullOrWhiteSpace(student.RegistrationNumber) &&
                _context.Students.Any(s => s.RegistrationNumber == student.RegistrationNumber))
            {
                ModelState.AddModelError("RegistrationNumber", "Registration number already exists.");
            }

            if (!ModelState.IsValid)
            {
                return View(student);
            }

            _context.Students.Add(student);
            _context.SaveChanges();

            return RedirectToAction(nameof(Index));
        }
    }
}
