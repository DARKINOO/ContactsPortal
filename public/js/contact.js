const BASE_URL = "http://localhost:3000/api";

const token = localStorage.getItem("token");

function authHeader(){
    return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };
}

//add Contact
async function addContact(){
    const contact = {
        firstName: document.getElementById("firstName").value,
        lastName: document.getElementById("lastName").value,
        primaryEmail: document.getElementById("primaryEmail").value,
        primaryPhone: document.getElementById("primaryPhone").value,
        company: document.getElementById("company").value,
        jobTitle: document.getElementById("jobTitle").value
    };

    const res = await fetch('http://localhost:3000/api/contacts', {
        method: 'POST',
        headers: authHeader(),
        body: JSON.stringify(contact)
    });

    const data = await res.json();
    alert(data.message || 'Contact added successfully');
    loadContacts();
}

//load all contacts
async function loadContacts(){
    const res = await fetch('http://localhost:3000/api/contacts',{
        headers: authHeader()
    });

    const data = await res.json();
    const list = document.getElementById("contactsList");

    list.innerHTML="";

    data.data.forEach(c=>{
        list.innerHTML += `
        <div class="contact-card">
             <strong>${c.firstName} ${c.lastName}</strong>
            <button class="delete-btn" onclick="deleteContact('${c._id}')">Delete</button>
            <br>
            Phone: ${c.primaryPhone || "N/A"} <br>
            Email: ${c.primaryEmail || "N/A"} <br>
            Company: ${c.company || "N/A"} <br>
            Job: ${c.jobTitle || "N/A"}
        </div>    
        `;
    });
}

//Search Contacts
async function searchContacts(){
    const query = document.getElementById("searchInput").value;

    const res = await fetch(`http://localhost:3000/api/contacts?search=${query}`,{
        headers: authHeader()
    });

    const data = await res.json();

    const list = document.getElementById("contactsList");
    list.innerHTML = "";

    data.data.forEach(c=>{
         list.innerHTML += `
        <div class="contact-card">
            <strong>${c.firstName} ${c.lastName}</strong>
            <br>
            Phone: ${c.primaryPhone || "N/A"} <br>
            Email: ${c.primaryEmail || "N/A"} <br>
            Company: ${c.company || "N/A"}
        </div>
        `;
    });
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

loadContacts();