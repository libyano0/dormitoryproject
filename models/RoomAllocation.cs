using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DormitoryManagement.Models
{
    public class RoomAllocation
    {
        [Key]
        public int AllocationID { get; set; }

        [Required]
        public int StudentID { get; set; }

        [Required]
        public int RoomID { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        public DateTime? EndDate { get; set; }

        [ForeignKey("StudentID")]
        public Student? Student { get; set; }

        [ForeignKey("RoomID")]
        public Room? Room { get; set; }
    }
}