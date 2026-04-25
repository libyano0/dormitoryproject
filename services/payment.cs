using DormitoryManagement.Data;
using DormitoryManagement.Models;

namespace DormitoryManagement.Services
{
    public class PaymentService
    {
        private readonly ApplicationDbContext _context;

        public PaymentService(ApplicationDbContext context)
        {
            _context = context;
        }

        public bool ProcessPayment(int feeId, decimal amount)
        {
            var fee = _context.StudentFees.Find(feeId);
            if (fee == null)
                return false;

            if (!ValidationService.IsValidAmount(amount))
                return false;

            var payment = new Payment
            {
                FeeID = feeId,
                AmountPaid = amount
            };

            _context.Payments.Add(payment);
            _context.SaveChanges();

            return true;
        }
    }
}