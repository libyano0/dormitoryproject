using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DormitoryManagement.Models
{
    public class StudentFee
    {
        [Key]
        public int FeeID { get; set; }

        [Required]
        public int StudentID { get; set; }

        [Required]
        public decimal Amount { get; set; }

        [Required]
        public DateTime DueDate { get; set; }

        [ForeignKey("StudentID")]
        public Student? Student { get; set; }

        public ICollection<Payment> Payments { get; set; } = new List<Payment>();
        public ICollection<DuesCalculation> DuesCalculations { get; set; } = new List<DuesCalculation>();
    }
}