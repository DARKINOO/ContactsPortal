const BASE_URL = "http://localhost:3000/api";

const token = localStorage.getItem("token");

function authHeader(){
    return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };
}

//upload avatar fxn
async function uploadPhoto(file){
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

//add Contact
async function addContact(){
    try {
        // Get avatar
        let avatarUrl = document.getElementById("avatarUrl").value;
        const avatarFile = document.getElementById("avatarInput").files[0];
        
        if (avatarFile) {
            avatarUrl = await uploadPhoto(avatarFile);
        }
        
        // Get tags
        const tagsInput = document.getElementById("tags").value;
        const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()) : [];
        
        const contact = {
            firstName: document.getElementById("firstName").value,
            lastName: document.getElementById("lastName").value,
            primaryPhone: document.getElementById("primaryPhone").value || null,
            secondaryPhone: document.getElementById("secondaryPhone").value || null,
            workPhone: document.getElementById("workPhone").value || null,
            mobilePhone: document.getElementById("mobilePhone").value || null,
            primaryEmail: document.getElementById("primaryEmail").value || null,
            secondaryEmail: document.getElementById("secondaryEmail").value || null,
            workEmail: document.getElementById("workEmail").value || null,
            homeAddress: document.getElementById("homeAddress").value || null,
            workAddress: document.getElementById("workAddress").value || null,
            otherAddress: document.getElementById("otherAddress").value || null,
            company: document.getElementById("company").value || null,
            jobTitle: document.getElementById("jobTitle").value || null,
            notes: document.getElementById("notes").value || null,
            avatarUrl: avatarUrl || null,
            tags: tags
        };

        const res = await fetch('http://localhost:3000/api/contacts', {
            method: 'POST',
            headers: authHeader(),
            body: JSON.stringify(contact)
        });

        const data = await res.json();
        
        if (data.message) {
            alert(data.message);
        } else {
            alert('Contact added successfully!');
        }
        
        clearForm();
        loadContacts();
    } catch (error) {
        console.error('Error adding contact:', error);
        alert('Error adding contact: ' + error.message);
    }
}

//clear form after adding contact
function clearForm() {
    document.getElementById("firstName").value = '';
    document.getElementById("lastName").value = '';
    document.getElementById("primaryPhone").value = '';
    document.getElementById("secondaryPhone").value = '';
    document.getElementById("workPhone").value = '';
    document.getElementById("mobilePhone").value = '';
    document.getElementById("primaryEmail").value = '';
    document.getElementById("secondaryEmail").value = '';
    document.getElementById("workEmail").value = '';
    document.getElementById("homeAddress").value = '';
    document.getElementById("workAddress").value = '';
    document.getElementById("otherAddress").value = '';
    document.getElementById("company").value = '';
    document.getElementById("jobTitle").value = '';
    document.getElementById("notes").value = '';
    document.getElementById("avatarUrl").value = '';
    document.getElementById("tags").value = '';
    document.getElementById("avatarInput").value = '';
    document.getElementById("avatarPreview").innerHTML = '';
}

//load all contacts
async function loadContacts(){
    const res = await fetch('http://localhost:3000/api/contacts',{
        headers: authHeader()
    });

    const data = await res.json();
    const list = document.getElementById("contactsList");

    list.innerHTML="";

    data.data.forEach(c=>{  //data.data contains array of contacts, c is each contact
        const avatar = c.avatarUrl || c.firstName.charAt(0).toUpperCase() + c.lastName.charAt(0).toUpperCase();
        const tags = c.tags ? c.tags.split(',').map(t => `<span class="tag">${t.trim()}</span>`).join('') : '';
        list.innerHTML += `
        <div class="contact-card">
             <div class="contact-avatar">
                    <img src="${avatar}" alt="${c.firstName} ${c.lastName}" onerror="this.src='https://via.placeholder.com/80?text=No+Photo'">
                    <div class="avatar-actions">
                        <button onclick='openEditBar(${JSON.stringify(c)})'>✏️ Edit</button>
                        <button class="delete-btn" onclick="deleteContact('${c.id}')">🗑️ Delete</button>
                    </div>
                </div>
                <div class="contact-details">
                    <h3>${c.firstName} ${c.lastName}</h3>
                    ${c.company ? `<p class="company"><strong>🏢 ${c.company}</strong></p>` : ''}
                    ${c.jobTitle ? `<p class="job-title">${c.jobTitle}</p>` : ''}
                    
                    ${c.primaryEmail ? `<p>📧 ${c.primaryEmail}</p>` : ''}
                    ${c.primaryPhone ? `<p>📱 ${c.primaryPhone}</p>` : ''}
                    ${c.mobilePhone ? `<p>📞 ${c.mobilePhone}</p>` : ''}
                    ${c.workPhone ? `<p>☎️ ${c.workPhone}</p>` : ''}
                    
                    ${c.homeAddress ? `<p>🏠 ${c.homeAddress}</p>` : ''}
                    ${c.notes ? `<p class="notes">📝 ${c.notes.substring(0, 200)}${c.notes.length > 200 ? '...' : ''}</p>` : ''}
                    
                    ${tags ? `<div class="tags">${tags}</div>` : ''}
                </div>
        </div>    
        `;
    });
}

//Search Contacts
async function searchContacts(){
    const query = document.getElementById("searchInput").value;

    const res = await fetch(`http://localhost:3000/api/contacts/search?query=${query}`,{
        headers: authHeader()
    });

    const data = await res.json();

    const list = document.getElementById("contactsList");
    list.innerHTML = "";

    data.data.forEach(c=>{
         const avatar = c.avatarUrl || 'https://via.placeholder.com/80?text=No+Photo';
         list.innerHTML += `
        <div class="contact-card">
           <div class="contact-avatar">
                <img src="${avatar}" alt="${c.firstName}" onerror="this.src='https://via.placeholder.com/80?text=No+Photo'">
                <div class="avatar-actions">
                    <button onclick='openEditBar(${JSON.stringify(c)})'>Edit</button>
                    <button class="delete-btn" onclick="deleteContact('${c.id}')">Delete</button>
                </div>
            </div>
            <div class="contact-details">
                <h3>${c.firstName} ${c.lastName}</h3>
                ${c.primaryPhone ? `<p>📱 ${c.primaryPhone}</p>` : ''}
                ${c.primaryEmail ? `<p>📧 ${c.primaryEmail}</p>` : ''}
                ${c.company ? `<p>🏢 ${c.company}</p>` : ''}
            </div>
        </div>
        `;
    });
}

//update contacts
async function updateContact(id, updatedFields) {
    const res = await fetch(`http://localhost:3000/api/contacts/${id}`, {
        method: "PUT",
        headers: {
            ...authHeader(),
            "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedFields)
    });

    const data = await res.json();
    alert(data.message || "Contact updated");
    loadContacts();
}

//delete contacts
async function deleteContact(id){
    if(!confirm("Delete this contact?")) return;

    const res = await fetch(`http://localhost:3000/api/contacts/${id}`,{
        method: "DELETE",
        headers: authHeader()
    });

    const data = await res.json();
    alert(data.message);
    loadContacts();
}

//exports contacts
async function exportContacts(){
    const res = await fetch('http://localhost:3000/api/contacts/export',{
        headers: authHeader()
    }); //fetch data
    const blob = await res.blob(); //convert to blob raw data
    const url = window.URL.createObjectURL(blob); //create url for download
    const a = document.createElement('a'); //create anchor element
    a.href = url; 
    a.download = 'contacts.csv'; 
    document.body.appendChild(a); //add to body
    a.click();//trigger download
    a.remove();
    window.URL.revokeObjectURL(url); //clean up
}

loadContacts();

//logic for edit bar open and close
let editingContactId = null;

function openEditBar(contact) {
    editingContactId = contact.id;

    // Set avatar preview
    if (contact.avatarUrl) {
        document.getElementById("editAvatarPreview").innerHTML = `<img src="${contact.avatarUrl}" alt="Avatar">`;
    }

    document.getElementById("editAvatarUrl").value = contact.avatarUrl || "";
    document.getElementById("editFirstName").value = contact.firstName;
    document.getElementById("editLastName").value = contact.lastName;
    document.getElementById("editPrimaryPhone").value = contact.primaryPhone || "";
    document.getElementById("editSecondaryPhone").value = contact.secondaryPhone || "";
    document.getElementById("editWorkPhone").value = contact.workPhone || "";
    document.getElementById("editMobilePhone").value = contact.mobilePhone || "";
    document.getElementById("editPrimaryEmail").value = contact.primaryEmail || "";
    document.getElementById("editSecondaryEmail").value = contact.secondaryEmail || "";
    document.getElementById("editWorkEmail").value = contact.workEmail || "";
    document.getElementById("editHomeAddress").value = contact.homeAddress || "";
    document.getElementById("editWorkAddress").value = contact.workAddress || "";
    document.getElementById("editOtherAddress").value = contact.otherAddress || "";
    document.getElementById("editCompany").value = contact.company || "";
    document.getElementById("editJobTitle").value = contact.jobTitle || "";
    document.getElementById("editNotes").value = contact.notes || "";
    document.getElementById("editTags").value = contact.tags || "";

    document.getElementById("editBar").style.display = "flex";
}

function closeEditBar() {
    document.getElementById("editBar").style.display = "none";
    document.getElementById("editAvatarPreview").innerHTML = '';
}

async function saveEdit() {
    // Get avatar
    let avatarUrl = document.getElementById("editAvatarUrl").value;
    const avatarFile = document.getElementById("editAvatarInput").files[0];
    
    if (avatarFile) {
        avatarUrl = await uploadPhoto(avatarFile);
    }
    
    // Get tags
    const tagsInput = document.getElementById("editTags").value;
    const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()) : [];
    
    const updated = {
        firstName: document.getElementById("editFirstName").value,
        lastName: document.getElementById("editLastName").value,
        primaryPhone: document.getElementById("editPrimaryPhone").value || null,
        secondaryPhone: document.getElementById("editSecondaryPhone").value || null,
        workPhone: document.getElementById("editWorkPhone").value || null,
        mobilePhone: document.getElementById("editMobilePhone").value || null,
        primaryEmail: document.getElementById("editPrimaryEmail").value || null,
        secondaryEmail: document.getElementById("editSecondaryEmail").value || null,
        workEmail: document.getElementById("editWorkEmail").value || null,
        homeAddress: document.getElementById("editHomeAddress").value || null,
        workAddress: document.getElementById("editWorkAddress").value || null,
        otherAddress: document.getElementById("editOtherAddress").value || null,
        company: document.getElementById("editCompany").value || null,
        jobTitle: document.getElementById("editJobTitle").value || null,
        notes: document.getElementById("editNotes").value || null,
        avatarUrl: avatarUrl || null,
        tags: tags
    };

    await updateContact(editingContactId, updated);
    closeEditBar();
}


//whole CSV import logic

let selectedFile = null;

// Handle file selection
function handleFileSelect(event) {
    const file = event.target.files[0];
    
    if (file) {
        if (!file.name.endsWith('.csv')) {
            alert('Please select a CSV file');
            event.target.value = '';
            return;
        }
        
        selectedFile = file;
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('importBtn').disabled = false;
        console.log('Selected file:', file);
    } else {
        selectedFile = null;
        document.getElementById('fileName').textContent = 'Choose CSV file...';
        document.getElementById('importBtn').disabled = true;
    }
}

// Download CSV template
async function downloadTemplate() {
    try {
        const res = await fetch('http://localhost:3000/api/import/template');
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'contact-import-template.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        alert('Error downloading template: ' + error.message);
    }
}

// Import CSV
async function importCSV() {
    console.log('Starting CSV import...');
    console.log('Selected file:', selectedFile);
    console.log('Using token:', token);

    if (!selectedFile) {
        alert('Please select a CSV file first');
        return;
    }
    
    // Show loading status
    document.getElementById('importStatus').style.display = 'block';
    document.getElementById('importResults').style.display = 'none';
    document.getElementById('importMessage').textContent = 'Uploading and processing CSV...';
    document.getElementById('importProgress').style.width = '50%';
    document.getElementById('importBtn').disabled = true;
    
    try {
        // Create FormData
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        console.log('FormData prepared:', formData);
        console.log('sending request...');
        // Upload and import
        const res = await fetch('http://localhost:3000/api/import/csv', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        const data = await res.json();
        console.log('Response data:', data);
        
        // Update progress
        document.getElementById('importProgress').style.width = '100%';
        
        if (data.success) {
            document.getElementById('importMessage').textContent = 'Import completed!';
            
            // Show results
            displayImportResults(data.data);
            
            // Reload contacts
            setTimeout(() => {
                loadContacts();
            }, 3000);
            
            // Reset file input
            document.getElementById('csvFileInput').value = '';
            document.getElementById('fileName').textContent = 'Choose CSV file...';
            selectedFile = null;
            
        } else {
            document.getElementById('importMessage').textContent = 'Import failed: ' + data.message;
        }
        
    } catch (error) {
        document.getElementById('importMessage').textContent = 'Error: ' + error.message;
        console.error('Import error:', error);
        console.error('Selected file during error:', selectedFile);
    } finally {
        document.getElementById('importBtn').disabled = false;
        
        // Hide progress after 3 seconds
        setTimeout(() => {
            document.getElementById('importStatus').style.display = 'none';
        }, 3000);
    }
}

// Display import results
function displayImportResults(results) {
    console.log('Displaying import results:', results);
    const resultsDiv = document.getElementById('importResults');
    resultsDiv.style.display = 'block';
    
    let html = `
        <div class="import-summary">
            <h3>Import Summary</h3>
            <p><strong>Total Records:</strong> ${results.total}</p>
            <p class="success-text"><strong>Successful:</strong> ${results.successful}</p>
            <p class="error-text"><strong>Failed:</strong> ${results.failed}</p>
        </div>
    `;
    
    // Show errors if any
    if (results.errors && results.errors.length > 0) {
        html += `
            <div class="import-errors">
                <h4>Errors (${results.errors.length}):</h4>
                <div class="error-list">
        `;
        
        results.errors.forEach(error => {
            html += `
                <div class="error-item">
                    <strong>Row ${error.row}:</strong> ${error.errors.join(', ')}
                    ${error.data ? `<br><small>Data: ${JSON.stringify(error.data)}</small>` : ''}
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    }
    
    resultsDiv.innerHTML = html;
}