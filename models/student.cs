using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DormitoryManagement.Models
{
    public class Student
    {
        [Key]
        public int StudentID { get; set; }

        [Required]
        [StringLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [StringLength(100)]
        public string? Registration { get; set; }

        [StringLength(100)]
        public string? RegistrationNumber { get; set; }

        public ICollection<RoomAllocation> RoomAllocations { get; set; } = new List<RoomAllocation>();
        public ICollection<StudentFee> StudentFees { get; set; } = new List<StudentFee>();
        public ICollection<Penalty> Penalties { get; set; } = new List<Penalty>();
        public ICollection<DuesCalculation> DuesCalculations { get; set; } = new List<DuesCalculation>();
    }
}