using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DormitoryManagement.Models
{
    public class DuesCalculation
    {
        [Key]
        public int DuesID { get; set; }

        [Required]
        public int StudentID { get; set; }

        [Required]
        public int FeeID { get; set; }

        [Required]
        public decimal AmountPaid { get; set; }

        [ForeignKey("StudentID")]
        public Student? Student { get; set; }

        [ForeignKey("FeeID")]
        public StudentFee? StudentFee { get; set; }
    }
}