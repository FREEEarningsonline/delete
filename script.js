import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, onValue, update } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDR2OugzoVNnKN6OUKsPxC9ajldlhanteE",
  authDomain: "tournament-af6dd.firebaseapp.com",
  projectId: "tournament-af6dd",
  storageBucket: "tournament-af6dd.firebasestorage.app",
  messagingSenderId: "726964405659",
  appId: "1:726964405659:web:d03f72c2d6f8721bc98d3e",
  measurementId: "G-GK0JNQ44N7"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const tableBody = document.getElementById("tableBody");
const deleteRequestsRef = ref(database, 'delete_requests');

// Real-time listener for requests
onValue(deleteRequestsRef, (snapshot) => {
  tableBody.innerHTML = "";
  
  if (snapshot.exists()) {
    const data = snapshot.val();
    const requestsArray = Object.keys(data).map(key => ({ id: key, ...data[key] })).reverse();

    requestsArray.forEach(request => {
      const date = new Date(request.createdAt).toLocaleString();
      const statusClass = request.status === 'approved' ? 'status-approved' : 'status-pending';
      const statusText = request.status === 'approved' ? 'Approved' : 'Pending';
      
      const approveButtonHtml = request.status === 'approved'
        ? `<button class="approve-btn" data-id="${request.id}" disabled>Approved</button>`
        : `<button class="approve-btn" data-id="${request.id}">Approve</button>`;

      const row = `
        <tr>
          <td>${date}</td>
          <td>${request.name || '-'}</td>
          <td><a href="mailto:${request.email}">${request.email}</a></td>
          <td>${request.userId || '-'}</td>
          <td>${request.reason || '-'}</td>
          <td>${request.message || '-'}</td>
          <td class="${statusClass}">${statusText}</td>
          <td>${approveButtonHtml}</td>
        </tr>
      `;
      tableBody.innerHTML += row;
    });
  } else {
    tableBody.innerHTML = `<tr><td colspan="8" class="no-data">No deletion requests found.</td></tr>`;
  }
});

// Event listener for Approve button clicks
tableBody.addEventListener('click', async (e) => {
  if (e.target.classList.contains('approve-btn') && !e.target.disabled) {
    const requestId = e.target.dataset.id;
    const requestRef = ref(database, `delete_requests/${requestId}`);
    
    e.target.disabled = true; // Instantly disable button
    e.target.textContent = 'Processing...';

    try {
      await update(requestRef, {
        status: 'approved'
      });
      console.log(`Request ${requestId} marked as approved.`);
      // The onValue listener will automatically update the UI.
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to approve request. Please check console for errors.");
      e.target.disabled = false; // Re-enable on error
      e.target.textContent = 'Approve';
    }
  }
});
