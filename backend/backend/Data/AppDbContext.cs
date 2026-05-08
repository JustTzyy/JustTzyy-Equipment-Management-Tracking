using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User>              Users              { get; set; }
    public DbSet<ConstructionSite>  ConstructionSites  { get; set; }
    public DbSet<Equipment>         Equipment          { get; set; }
    public DbSet<Employee>          Employees          { get; set; }
    public DbSet<SiteAssignment>    SiteAssignments    { get; set; }
    public DbSet<InventoryItem>     InventoryItems     { get; set; }
    public DbSet<KeyCheckout>       KeyCheckouts       { get; set; }
    public DbSet<SalesTransaction>  SalesTransactions  { get; set; }
    public DbSet<AuditLog>          AuditLogs          { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Users
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.GoogleId).IsUnique();
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.Role).HasConversion<string>();
        });

        // ConstructionSite
        modelBuilder.Entity<ConstructionSite>(e =>
        {
            e.Property(s => s.Status).HasConversion<string>();
        });

        // Equipment
        modelBuilder.Entity<Equipment>(e =>
        {
            e.HasIndex(eq => eq.EquipmentCode).IsUnique();
            e.HasIndex(eq => eq.SerialNumber).IsUnique();
            e.Property(eq => eq.Status).HasConversion<string>();
            e.HasOne(eq => eq.CurrentSite)
             .WithMany(s => s.Equipment)
             .HasForeignKey(eq => eq.CurrentSiteId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // Employee
        modelBuilder.Entity<Employee>(e =>
        {
            e.HasIndex(emp => emp.EmployeeCode).IsUnique();
            e.HasIndex(emp => emp.UserId).IsUnique();
            e.Property(emp => emp.Status).HasConversion<string>();
            e.HasOne(emp => emp.User)
             .WithOne(u => u.Employee)
             .HasForeignKey<Employee>(emp => emp.UserId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // SiteAssignment
        modelBuilder.Entity<SiteAssignment>(e =>
        {
            e.HasOne(sa => sa.Equipment)
             .WithMany(eq => eq.SiteAssignments)
             .HasForeignKey(sa => sa.EquipmentId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(sa => sa.Site)
             .WithMany(s => s.SiteAssignments)
             .HasForeignKey(sa => sa.SiteId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(sa => sa.AssignedBy)
             .WithMany(u => u.SiteAssignments)
             .HasForeignKey(sa => sa.AssignedById)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // InventoryItem
        modelBuilder.Entity<InventoryItem>(e =>
        {
            e.HasIndex(i => i.SKU).IsUnique();
            e.Property(i => i.Category).HasConversion<string>();
            e.HasOne(i => i.Site)
             .WithMany(s => s.InventoryItems)
             .HasForeignKey(i => i.SiteId)
             .OnDelete(DeleteBehavior.SetNull);
            e.HasOne(i => i.Equipment)
             .WithMany(eq => eq.InventoryItems)
             .HasForeignKey(i => i.EquipmentId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // KeyCheckout
        modelBuilder.Entity<KeyCheckout>(e =>
        {
            e.HasOne(kc => kc.Equipment)
             .WithMany(eq => eq.KeyCheckouts)
             .HasForeignKey(kc => kc.EquipmentId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(kc => kc.CheckedOutBy)
             .WithMany(u => u.KeyCheckouts)
             .HasForeignKey(kc => kc.CheckedOutById)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(kc => kc.Site)
             .WithMany(s => s.KeyCheckouts)
             .HasForeignKey(kc => kc.SiteId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // SalesTransaction
        modelBuilder.Entity<SalesTransaction>(e =>
        {
            e.Property(st => st.TransactionType).HasConversion<string>();
            e.Property(st => st.Status).HasConversion<string>();
            e.HasOne(st => st.Equipment)
             .WithMany(eq => eq.SalesTransactions)
             .HasForeignKey(st => st.EquipmentId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(st => st.CreatedBy)
             .WithMany(u => u.SalesTransactions)
             .HasForeignKey(st => st.CreatedById)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // AuditLog
        modelBuilder.Entity<AuditLog>(e =>
        {
            e.HasOne(al => al.User)
             .WithMany(u => u.AuditLogs)
             .HasForeignKey(al => al.UserId)
             .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
