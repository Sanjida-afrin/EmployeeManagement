$(document).ready(function () {
    const apiBaseUrl = "https://localhost:7001/api";
    let jwtToken = localStorage.getItem('jwt');


    $('#registerButton').on('click', function () {
        const registerData = {
            email: $('#registerEmail').val(),
            password: $('#registerPassword').val()
        };

        $.ajax({
            url: `${apiBaseUrl}/account/register`,
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(registerData),
            success: function () {
                $('#registerStatus')
                    .text("Registration successful! Please log in.")
                    .removeClass('text-danger')
                    .addClass('text-success');
            },
            error: function () {
                $('#registerStatus')
                    .text('Registration failed.')
                    .removeClass('text-success')
                    .addClass('text-danger');
            }
        });
    });

   
    $('#loginButton').on('click', function () {
        const loginData = {
            email: $('#loginEmail').val(),
            password: $('#loginPassword').val()
        };

        $.ajax({
            url: `${apiBaseUrl}/account/login`,
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(loginData),
            success: function (response) {
                localStorage.setItem('jwt', response.token);
                window.location.href = '/Home/Employees';
            },
            error: function () {
                $('#loginError').text('Login failed: Invalid email or password.');
            }
        });
    });

  
    if (window.location.pathname.endsWith('/Employees')) {
        if (!jwtToken) {
            window.location.href = '/';
        } else {
            loadEmployees();
        }
    }

    function loadEmployees() {
        $.ajax({
            url: `${apiBaseUrl}/employees`,
            type: 'GET',
            headers: { 'Authorization': 'Bearer ' + jwtToken },
            success: function (employees) {
                const tableBody = $('#employeeTableBody');
                tableBody.empty();

                employees.forEach(emp => {
                    tableBody.append(`
                        <tr data-id="${emp.id}">
                            <td>${emp.firstName} ${emp.lastName}</td>
                            <td>${emp.email}</td>
                            <td>${emp.department?.name || 'N/A'}</td>
                            <td>${emp.designation?.title || 'N/A'}</td>
                            <td>
                                <button class="btn btn-sm btn-warning btn-edit">Edit</button>
                                <button class="btn btn-sm btn-danger btn-delete">Delete</button>
                            </td>
                        </tr>
                    `);
                });
            },
            error: function (xhr) {
                if (xhr.status === 401) {
                    alert("Session expired. Please log in again.");
                    localStorage.removeItem('jwt');
                    window.location.href = '/';
                }
            }
        });
    }

  
    $('#employeeForm').on('submit', function (e) {
        e.preventDefault();

        const employeeData = {
            id: parseInt($('#employeeId').val()) || 0,
            firstName: $('#firstName').val(),
            lastName: $('#lastName').val(),
            email: $('#email').val(),
            phoneNumber: $('#phoneNumber').val(),
            departmentId: parseInt($('#departmentId').val()) || null,
            designationId: parseInt($('#designationId').val()) || null
        };

        const isUpdate = employeeData.id > 0;
        const ajaxUrl = isUpdate ? `${apiBaseUrl}/employees/${employeeData.id}` : `${apiBaseUrl}/employees`;
        const ajaxType = isUpdate ? 'PUT' : 'POST';

        $.ajax({
            url: ajaxUrl,
            type: ajaxType,
            contentType: 'application/json',
            headers: { 'Authorization': 'Bearer ' + jwtToken },
            data: JSON.stringify(employeeData),
            success: function () {
                loadEmployees();
                $('#employeeForm')[0].reset();
                $('#employeeId').val('');
            },
            error: function () {
                alert('An error occurred. Could not save employee.');
            }
        });
    });

   
    $('#employeeTableBody').on('click', '.btn-edit', function () {
        const employeeId = $(this).closest('tr').data('id');

        $.ajax({
            url: `${apiBaseUrl}/employees/${employeeId}`,
            type: 'GET',
            headers: { 'Authorization': 'Bearer ' + jwtToken },
            success: function (emp) {
                $('#employeeId').val(emp.id);
                $('#firstName').val(emp.firstName);
                $('#lastName').val(emp.lastName);
                $('#email').val(emp.email);
                $('#phoneNumber').val(emp.phoneNumber);
                $('#departmentId').val(emp.departmentId);
                $('#designationId').val(emp.designationId);
            }
        });
    });

  
    $('#employeeTableBody').on('click', '.btn-delete', function () {
        const employeeId = $(this).closest('tr').data('id');

        if (confirm('Are you sure you want to delete this employee?')) {
            $.ajax({
                url: `${apiBaseUrl}/employees/${employeeId}`,
                type: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + jwtToken },
                success: function () {
                    loadEmployees();
                },
                error: function () {
                    alert('Could not delete employee.');
                }
            });
        }
    });
});
