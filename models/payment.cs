using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DormitoryManagement.Models
{
    public class Payment
    {
        [Key]
        public int PaymentID { get; set; }

        [Required]
        public int FeeID { get; set; }

        [Required]
        public decimal AmountPaid { get; set; }

        [ForeignKey("FeeID")]
        public StudentFee? StudentFee { get; set; }
    }
}