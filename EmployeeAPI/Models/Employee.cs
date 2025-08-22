namespace EmployeeAPI.Models
{
    public class Employee
    {
        public int Id { get; set; }
        public required string FirstName { get; set; }
        public required string LastName { get; set; }
        public required string Email { get; set; }
        public string? PhoneNumber { get; set; }
        public int DepartmentId { get; set; }
        public int DesignationId { get; set; }

        public required Department Department { get; set; }
        public required Designation Designation { get; set; }
    }
}
