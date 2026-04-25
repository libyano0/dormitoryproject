using DormitoryManagement.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace DormitoryManagement.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Dormitory> Dormitories { get; set; }
        public DbSet<Room> Rooms { get; set; }
        public DbSet<Student> Students { get; set; }
        public DbSet<RoomAllocation> RoomAllocations { get; set; }
        public DbSet<StudentFee> StudentFees { get; set; }
        public DbSet<Penalty> Penalties { get; set; }
        public DbSet<DuesCalculation> DuesCalculations { get; set; }
        public DbSet<Payment> Payments { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<DuesCalculation>()
                .HasOne(d => d.Student)
                .WithMany(s => s.DuesCalculations)
                .HasForeignKey(d => d.StudentID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<DuesCalculation>()
                .HasOne(d => d.StudentFee)
                .WithMany(f => f.DuesCalculations)
                .HasForeignKey(d => d.FeeID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<StudentFee>()
                .HasOne(f => f.Student)
                .WithMany(s => s.StudentFees)
                .HasForeignKey(f => f.StudentID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Payment>()
                .Property(p => p.AmountPaid)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Penalty>()
                .Property(p => p.Amount)
                .HasPrecision(18, 2);

            modelBuilder.Entity<StudentFee>()
                .Property(f => f.Amount)
                .HasPrecision(18, 2);

            modelBuilder.Entity<DuesCalculation>()
                .Property(d => d.AmountPaid)
                .HasPrecision(18, 2);
        }
    }
}