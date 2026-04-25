using System;
using System.Linq;
using DormitoryManagement.Data;
using DormitoryManagement.Models;

namespace DormitoryManagement.Services
{
    public class AllocationService
    {
        private readonly ApplicationDbContext _context;

        public AllocationService(ApplicationDbContext context)
        {
            _context = context;
        }

        public bool CreateAllocation(int studentId, int roomId)
        {
            var student = _context.Students.Find(studentId);
            if (student == null)
                return false;

            var room = _context.Rooms.Find(roomId);
            if (room == null)
                return false;

            if (string.IsNullOrWhiteSpace(room.Status) || !ValidationService.IsRoomAvailable(room.Status))
                return false;

            bool alreadyAllocated = _context.RoomAllocations
                .Any(a => a.StudentID == studentId && a.EndDate == null);

            if (alreadyAllocated)
                return false;

            var allocation = new RoomAllocation
            {
                StudentID = studentId,
                RoomID = roomId,
                StartDate = DateTime.Now,
                EndDate = null
            };

            _context.RoomAllocations.Add(allocation);
            _context.SaveChanges();

            return true;
        }
    }
}