using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DormitoryManagement.Models
{
    public class Dormitory
    {
        [Key]
        public int DormitoryID { get; set; }

        [Required]
        [StringLength(100)]
        public string DormitoryName { get; set; } = string.Empty;

        public ICollection<Room> Rooms { get; set; } = new List<Room>();
    }
}