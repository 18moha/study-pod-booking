// Pods array
const pods = [
    { id: "POD-A", capacity: 4 },
    { id: "POD-B", capacity: 4 },
    { id: "POD-C", capacity: 4 },
];

// Bookings array and history stack
let bookings = [
    { podId: "POD-A", time: "09:00", students: ["SIT-001", "SIT-045"] },
    { podId: "POD-B", time: "10:00", students: ["SMC-210"] },
];

let bookingHistoryStack = [];
let redoHistoryStack = [];
let flaggedDuplicatesAttempted = 0;

// DOM elements
const podSelect = document.getElementById('podSelect');
const timeInput = document.getElementById('timeInput');
const studentIdsInput = document.getElementById('studentIdsInput');
const bookingForm = document.getElementById('bookingForm');
const errorsDiv = document.getElementById('errors');
const bookingsTableBody = document.getElementById('bookingsTableBody');
const totalBookingsSpan = document.getElementById('totalBookings');
const totalUniqueStudentsSpan = document.getElementById('totalUniqueStudents');
const busiestHourSpan = document.getElementById('busiestHour');
const fillRateList = document.getElementById('fillRateList');
const flaggedDuplicatesSpan = document.getElementById('flaggedDuplicates');
const undoButton = document.getElementById('undo-button');
const redoButton = document.getElementById('redo-button');

// Populate pod dropdown
function populatePodSelect() {
    podSelect.innerHTML = ''; // Clear existing options
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Select a Pod';
    podSelect.appendChild(defaultOption);

    pods.forEach(pod => {
        const option = document.createElement('option');
        option.value = pod.id;
        option.textContent = pod.id;
        podSelect.appendChild(option);
    });
}

// On page load, call populatePodSelect
document.addEventListener('DOMContentLoaded', function() {
    populatePodSelect();
    timeInput.min = '08:00'; // Operating hours range
    timeInput.max = '19:00';
    renderBookingsTable();
    recomputeInsights();
});

// Render the current bookings table
function renderBookingsTable() {
    bookingsTableBody.innerHTML = ''; // Clear the table
    if (bookings.length === 0) {
        bookingsTableBody.innerHTML = '<tr><td colspan="6">No bookings yet.</td></tr>';
    } else {
        bookings.forEach((booking, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${booking.podId}</td>
                <td>${booking.time}</td>
                <td>${booking.students.length}</td>
                <td>${booking.students.join(', ')}</td>
                <td><button class="remove-btn" onclick="removeBooking(${index})">Remove</button></td>
            `;
            bookingsTableBody.appendChild(row);
        });
    }
}

// Handle the form submission
bookingForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const podId = podSelect.value;
    const time = timeInput.value;
    const studentIds = studentIdsInput.value.split(',').map(id => id.trim());

    // Validate input
    if (!podId || !time || !studentIds.length) {
        showError('Please fill in all the fields.');
        return;
    }

    // Add booking
    bookings.push({ podId, time, students: studentIds });
    bookingHistoryStack.push({ action: 'add', booking: { podId, time, students: studentIds } });
    renderBookingsTable();
    recomputeInsights();
    studentIdsInput.value = ''; // Clear the input field
    timeInput.value = ''; // Clear the time field
    podSelect.value = ''; // Reset the pod selection
});

// Remove a booking from the list
function removeBooking(index) {
    const removedBooking = bookings.splice(index, 1)[0];
    bookingHistoryStack.push({ action: 'remove', booking: removedBooking });
    renderBookingsTable();
    recomputeInsights();
}

// Show error message
function showError(message) {
    errorsDiv.textContent = message;
    errorsDiv.style.display = 'block';
    setTimeout(() => {
        errorsDiv.style.display = 'none';
    }, 5000);
}

// Recompute insights based on current bookings
function recomputeInsights() {
    totalBookingsSpan.textContent = bookings.length;
    const uniqueStudents = new Set(bookings.flatMap(booking => booking.students));
    totalUniqueStudentsSpan.textContent = uniqueStudents.size;

    // Find the busiest hour (highest number of bookings for a given hour)
    const hoursCount = {};
    bookings.forEach(booking => {
        const hour = booking.time.split(":")[0];
        hoursCount[hour] = (hoursCount[hour] || 0) + 1;
    });

    const busiestHour = Object.keys(hoursCount).reduce((a, b) => hoursCount[a] > hoursCount[b] ? a : b, '');
    busiestHourSpan.textContent = busiestHour || 'N/A';

    // Fill-rate per pod
    const fillRates = pods.map(pod => {
        const podBookings = bookings.filter(b => b.podId === pod.id);
        return { podId: pod.id, fillRate: (podBookings.length / 12 * 100).toFixed(2) + '%' };
    });

    fillRateList.innerHTML = '';
    fillRates.forEach(rate => {
        const li = document.createElement('li');
        li.textContent = `${rate.podId}: ${rate.fillRate}`;
        fillRateList.appendChild(li);
    });

    // Flagged duplicates (Rule violations)
    flaggedDuplicatesSpan.textContent = flaggedDuplicatesAttempted;
}
