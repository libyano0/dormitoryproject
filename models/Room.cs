using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DormitoryManagement.Models
{
    public class Room
    {
        [Key]
        public int RoomID { get; set; }

        [Required]
        [StringLength(50)]
        public string RoomNumber { get; set; } = string.Empty;

        [StringLength(50)]
        public string? Status { get; set; }

        [Required]
        public int DormitoryID { get; set; }

        [ForeignKey("DormitoryID")]
        public Dormitory? Dormitory { get; set; }

        public ICollection<RoomAllocation> RoomAllocations { get; set; } = new List<RoomAllocation>();
    }
}