using System;

namespace DormitoryManagement.Services
{
    public static class ValidationService
    {
        public static bool IsValidAmount(decimal amount)
        {
            return amount > 0;
        }

        public static bool IsValidPaymentMethod(string method)
        {
            return !string.IsNullOrWhiteSpace(method);
        }

        public static bool IsValidDateRange(DateTime checkIn, DateTime checkOut)
        {
            return checkOut > checkIn;
        }

        public static bool IsRoomAvailable(string status)
        {
            return status == "Available";
        }
    }
}