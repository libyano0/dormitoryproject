using System;
using System.Collections.Generic;
using DormitoryManagement.Models;
using Microsoft.AspNetCore.Mvc.Rendering;

namespace DormitoryManagement.ViewModels
{
    public class RoomAllocationCreateViewModel
    {
        public int StudentID { get; set; }
        public int RoomID { get; set; }
        public DateTime StartDate { get; set; } = DateTime.Today;
        public DateTime? EndDate { get; set; }

        public List<SelectListItem> Students { get; set; } = new();
        public List<SelectListItem> Rooms { get; set; } = new();
    }
}