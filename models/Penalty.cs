using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DormitoryManagement.Models
{
    public class Penalty
    {
        [Key]
        public int PenaltyID { get; set; }

        [Required]
        public int StudentID { get; set; }

        [Required]
        public decimal Amount { get; set; }

        [Required]
        public DateTime AppliedDate { get; set; }

        [ForeignKey("StudentID")]
        public Student? Student { get; set; }
    }
}