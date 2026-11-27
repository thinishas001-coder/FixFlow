document.addEventListener("DOMContentLoaded", function () {

    // Get HTML Elements

    const reportButton = document.getElementById("reportButton");
    const issueSection = document.getElementById("issueSection");
    const issueForm = document.getElementById("issueForm");
    const successMessage = document.getElementById("successMessage");

    const trackingForm = document.getElementById("trackingForm");
    const trackingResult = document.getElementById("trackingResult");

    const adminTickets = document.getElementById("adminTickets");
    const priorityFilter = document.getElementById("priorityFilter");
    const searchAdminButton = document.getElementById("searchAdminButton");


    // Open Issue Form

    reportButton.addEventListener("click", function () {

        issueSection.style.display = "block";

        issueSection.scrollIntoView({
            behavior: "smooth"
        });

    });


    // Submit Issue Form

    issueForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const employeeName =
            document.getElementById("employeeName").value;

        const employeeId =
            document.getElementById("employeeId").value;

        const department =
            document.getElementById("department").value;

        const category =
            document.getElementById("category").value;

        const priority =
            document.getElementById("priority").value;

        const description =
            document.getElementById("description").value;


        // Generate Ticket ID

        const ticketId =
            "FF" + Date.now().toString().slice(-6);


        // Create Ticket Object

        const ticket = {
            ticketId: ticketId,
            employeeName: employeeName,
            employeeId: employeeId,
            department: department,
            category: category,
            priority: priority,
            description: description,
            status: "Submitted"
        };


        // Get Existing Tickets

        let tickets =
            JSON.parse(localStorage.getItem("fixflowTickets")) || [];


        // Add New Ticket

        tickets.push(ticket);


        // Save Tickets

        localStorage.setItem(
            "fixflowTickets",
            JSON.stringify(tickets)
        );


        // Success Message

        successMessage.innerHTML =
            "Request Submitted Successfully!<br>" +
            "Ticket ID: " + ticketId + "<br>" +
            "Employee: " + employeeName;


        console.log("New Issue Submitted");
        console.log("Saved Ticket:", ticket);


        issueForm.reset();

        displayTickets();

    });


    // Track Ticket

    trackingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const searchTicketId =
            document.getElementById("searchTicketId").value.trim();

        const tickets =
            JSON.parse(localStorage.getItem("fixflowTickets")) || [];

        const foundTicket = tickets.find(function (ticket) {

            return ticket.ticketId.toLowerCase() ===
                searchTicketId.toLowerCase();

        });


        if (foundTicket) {

            trackingResult.innerHTML =
                "<h3>Ticket Found!</h3>" +
                "<p><strong>Ticket ID:</strong> " + foundTicket.ticketId + "</p>" +
                "<p><strong>Employee:</strong> " + foundTicket.employeeName + "</p>" +
                "<p><strong>Department:</strong> " + foundTicket.department + "</p>" +
                "<p><strong>Category:</strong> " + foundTicket.category + "</p>" +
                "<p><strong>Priority:</strong> " + foundTicket.priority + "</p>" +
                "<p><strong>Description:</strong> " + foundTicket.description + "</p>" +
                "<p><strong>Status:</strong> " + foundTicket.status + "</p>";

        } else {

            trackingResult.innerHTML =
                "<p>Ticket not found. Please check your Ticket ID.</p>";

        }

    });


    // Admin Panel - Display Tickets

    function displayTickets() {

        const tickets =
            JSON.parse(localStorage.getItem("fixflowTickets")) || [];


        // Dashboard Ticket Count

        document.getElementById("totalTickets").textContent =
            tickets.length;

        document.getElementById("submittedTickets").textContent =
            tickets.filter(function (ticket) {
                return ticket.status === "Submitted";
            }).length;

        document.getElementById("inProgressTickets").textContent =
            tickets.filter(function (ticket) {
                return ticket.status === "In Progress";
            }).length;

        document.getElementById("resolvedTickets").textContent =
            tickets.filter(function (ticket) {
                return ticket.status === "Resolved";
            }).length;


        // Priority Filter

        const selectedPriority = priorityFilter.value;

        const filteredTickets = selectedPriority === "All"
            ? tickets
            : tickets.filter(function (ticket) {
                return ticket.priority === selectedPriority;
            });


        // Display Tickets

        adminTickets.innerHTML = "";

        if (filteredTickets.length === 0) {

            adminTickets.innerHTML = "<p>No tickets available.</p>";

            return;

        }


        filteredTickets.forEach(function (ticket) {

            adminTickets.innerHTML +=
                "<div class='admin-ticket'>" +

                "<h3>Ticket ID: " + ticket.ticketId + "</h3>" +

                "<p>Employee: " + ticket.employeeName + "</p>" +

                "<p>Department: " + ticket.department + "</p>" +

                "<p>Priority: " + ticket.priority + "</p>" +

                "<p>Status: " + ticket.status + "</p>" +

                "<label>Update Status:</label>" +

                "<select id='status-" + ticket.ticketId + "'>" +

                "<option value='Submitted'>Submitted</option>" +
                "<option value='In Progress'>In Progress</option>" +
                "<option value='Resolved'>Resolved</option>" +

                "</select>" +

                "<button type='button' onclick=\"updateTicketStatus('" +
                ticket.ticketId + "')\">Update</button>" +

                "<button type='button' onclick=\"deleteTicket('" +
                ticket.ticketId + "')\">Delete</button>" +

                "</div>";


            // Keep Current Status Selected

            document.getElementById("status-" + ticket.ticketId).value =
                ticket.status;

        });

    }


    // Priority Filter Event

    priorityFilter.addEventListener("change", function () {

        displayTickets();

    });


    // Update Ticket Status

    window.updateTicketStatus = function (ticketId) {

        let tickets =
            JSON.parse(localStorage.getItem("fixflowTickets")) || [];

        const newStatus =
            document.getElementById("status-" + ticketId).value;

        const ticket = tickets.find(function (item) {

            return item.ticketId === ticketId;

        });


        if (ticket) {

            ticket.status = newStatus;

            localStorage.setItem(
                "fixflowTickets",
                JSON.stringify(tickets)
            );


            displayTickets();

            // Refresh Employee Tracking If Same Ticket Is Open

            const currentSearchId =
                document.getElementById("searchTicketId").value.trim();

            if (currentSearchId.toLowerCase() === ticketId.toLowerCase()) {
                trackingForm.dispatchEvent(new Event("submit", {
                    bubbles: true,
                    cancelable: true
                }));
            }

            alert("Ticket status updated successfully!");

        }

    };


    // Delete Ticket

    window.deleteTicket = function (ticketId) {

        const confirmDelete =
            confirm("Are you sure you want to delete this ticket?");


        if (confirmDelete) {

            let tickets =
                JSON.parse(localStorage.getItem("fixflowTickets")) || [];

            tickets = tickets.filter(function (ticket) {

                return ticket.ticketId !== ticketId;

            });


            localStorage.setItem(
                "fixflowTickets",
                JSON.stringify(tickets)
            );


            displayTickets();

            trackingResult.innerHTML = "";

            alert("Ticket deleted successfully!");

        }

    };


    // Admin Search Ticket

    searchAdminButton.addEventListener("click", function () {

        const searchId =
            document.getElementById("adminSearch").value.trim();

        const tickets =
            JSON.parse(localStorage.getItem("fixflowTickets")) || [];

        const foundTicket = tickets.find(function (ticket) {

            return ticket.ticketId.toLowerCase() ===
                searchId.toLowerCase();

        });


        if (foundTicket) {

            const ticketCard =
                document.getElementById("status-" + foundTicket.ticketId);

            ticketCard.closest(".admin-ticket").scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        } else {

            alert("Ticket not found!");

        }

    });


    // Initial Dashboard Display

    displayTickets();

});