using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class RemoveHRAndSalesRoles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Modify the Role column to remove HRStaff and SalesStaff values
            migrationBuilder.Sql(@"
                ALTER TABLE Users 
                MODIFY COLUMN Role ENUM('Admin','SiteManager','EquipmentOperator','Pending') 
                NOT NULL DEFAULT 'Pending';
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Restore the original Role enum with all values
            migrationBuilder.Sql(@"
                ALTER TABLE Users 
                MODIFY COLUMN Role ENUM('Admin','SiteManager','EquipmentOperator','HRStaff','SalesStaff','Pending') 
                NOT NULL DEFAULT 'Pending';
            ");
        }
    }
}
