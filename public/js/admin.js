const BASE = "http://localhost:3000/api/admin";
const token = localStorage.getItem("token");

function headers(){
    return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };
}

/************ DASHBOARD ************/
async function loadDashboard(){
    const r = await fetch(`${BASE}/dashboard`, { headers: headers() });
    const json = await r.json();
    renderDashboard(json);
}

/************ ALL USERS ************/
async function getAllUsers(){
    const r = await fetch(`${BASE}/allUsers`, { headers: headers() });
    const json = await r.json();
    renderUsers(json);
}

/************ USER DETAILS ************/
async function getUserDetails(){
    let id=document.getElementById("uid").value;
    const r = await fetch(`${BASE}/usersDetails/${id}`,{headers:headers()});
    const json = await r.json();
    renderUserDetails(json);
}

/************ CREATE USER ************/
async function createUser(){
    const body={
        firstName:cfname.value,
        lastName:clname.value,
        email:cemail.value,
        password:cpass.value,
        role:crole.value
    }
    let r=await fetch(`${BASE}/createUser`,{
        method:"POST",
        headers:headers(),
        body:JSON.stringify(body)
    });
    let res=await r.json();
    document.getElementById("createMsg").innerText=res.message;
}

/************ UPDATE USER ************/
async function updateUser(){
    const id=uid_u.value;
    const body={
        firstName:ufname.value,
        lastName:ulname.value,
        email:uemail.value,
        password:upass.value || undefined,
        role:urole.value,
        isActive:true
    };
    const r=await fetch(`${BASE}/updateUser/${id}`,{
        method:"PUT",
        headers:headers(),
        body:JSON.stringify(body)
    });
    let res=await r.json();
    updateMsg.innerText=res.message;
}

/************ ACTIVATE / SUSPEND ************/
async function activateUser(){
    const id=actID.value;
    let r=await fetch(`${BASE}/activateUser/${id}`,{
        method:"POST",
        headers:headers()
    });
    statusMsg.innerText=(await r.json()).message;
}

async function suspendUser(){
    const id=actID.value;
    let r=await fetch(`${BASE}/suspendUser/${id}`,{
        method:"POST",
        headers:headers()
    });
    statusMsg.innerText=(await r.json()).message;
}

/************ DELETE USER ************/
async function deleteUser(){
    const id=delUID.value;
    let r=await fetch(`${BASE}/deleteUser/${id}`,{
        method:"DELETE",
        headers:headers()
    });
    deleteMsg.innerText=(await r.json()).message;
}

/************ USER ACTIVITY ************/
async function getUserActivity(){
    const id=logID.value;
    const r=await fetch(`${BASE}/userActivity/${id}`,{headers:headers()});
    const json = await r.json();
    renderActivity(json);
}

/* ---------- Render helpers ---------- */
function renderDashboard(resp){
    const container = document.getElementById('dashboard');
    container.innerHTML = '';
    if(!resp || !resp.data) return container.innerText = 'No data';
    const data = resp.data;

    // Users cards
    const users = data.users || {};
    const contacts = data.contacts || {};

    const cards = document.createElement('div');
    cards.className = 'dashboard-cards';

    const makeCard = (label, num, note='') => {
        const c = document.createElement('div');
        c.className = 'dash-card';
        c.innerHTML = `<div class="num">${num}</div><div class="label">${label}</div>${note ? `<div style="margin-top:8px;color:var(--muted);font-size:12px">${note}</div>`: ''}`;
        return c;
    };

    cards.appendChild(makeCard('Total Users', users.total || 0));
    cards.appendChild(makeCard('Active Users', users.active || 0));
    cards.appendChild(makeCard('Inactive Users', users.inactive || 0));
    cards.appendChild(makeCard('Total Contacts', contacts.total || 0));

    // Recent signups
    const recent = document.createElement('div');
    recent.className = 'dash-card';
    const signups = (users.newSignups || []).map(u => `<div style="margin-bottom:6px"><strong>${u.firstName} ${u.lastName}</strong> · <span style="color:var(--muted);font-size:12px">${new Date(u.createdAt).toLocaleString()}</span></div>`).join('');
    recent.innerHTML = `<div class="label">Recent Signups</div><div style="margin-top:8px">${signups || '<span style="color:var(--muted)">No recent signups</span>'}</div>`;
    cards.appendChild(recent);

    // Top users (contacts count)
    const top = document.createElement('div');
    top.className = 'dash-card';
    const topUsers = (data.topUsers && data.topUsers.users) || [];
    let topHtml = '<div class="label">Top Users (by contacts)</div>';
    topHtml += '<div style="margin-top:8px">';
    topUsers.forEach(item => {
        const name = item.user ? `${item.user.firstName} ${item.user.lastName}` : 'Unknown';
        const count = item.contactCount || 0;
        topHtml += `<div style="margin-bottom:8px"><strong style="color:var(--neon)">${name}</strong> <span style="color:var(--muted)">· ${count} contacts</span><div class="bar"><div class="fill" style="width:${Math.min(100, count*10)}%"></div></div></div>`;
    });
    topHtml += '</div>';
    top.innerHTML = topHtml;
    cards.appendChild(top);

    container.appendChild(cards);
}

function renderUsers(resp){
    const container = document.getElementById('users');
    container.innerHTML = '';
    if(!resp || !resp.data) return container.innerText = 'No users';
    const users = resp.data;

    const table = document.createElement('table');
    const thead = document.createElement('thead');
    thead.innerHTML = '<tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Contacts</th></tr>';
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    users.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${u.id}</td><td>${u.firstName} ${u.lastName}</td><td>${u.email}</td><td>${u.role}</td><td>${u.isActive ? 'Yes' : 'No'}</td><td>${u._count ? u._count.contacts : 0}</td>`;
        tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    container.appendChild(table);
}

function renderUserDetails(resp){
    const container = document.getElementById('userDetails');
    container.innerHTML = '';
    if(!resp || !resp.data) return container.innerText = 'No user details';
    const { user, recentContacts } = resp.data;
    if(!user) return container.innerText = 'User not found';

    const profile = document.createElement('div');
    profile.className = 'profile';
    profile.innerHTML = `<div class="meta"><div style="font-size:18px;color:var(--neon)"><strong>${user.firstName} ${user.lastName}</strong></div><div style="color:var(--muted)">${user.email}</div><div style="margin-top:8px;color:var(--muted)">Created: ${new Date(user.createdAt).toLocaleString()}</div><div style="color:var(--muted)">Contacts: ${user._count ? user._count.contacts : 0}</div></div>`;
    container.appendChild(profile);

    const recent = document.createElement('div');
    recent.className = 'recent-contacts';
    recent.innerHTML = '<h4 style="margin-top:12px;color:var(--neon)">Recent Contacts</h4>' + (recentContacts && recentContacts.length ? `<ul>${recentContacts.map(c=>`<li><strong>${c.firstName} ${c.lastName}</strong> · ${c.company || ''} · ${c.primaryEmail || ''}</li>`).join('')}</ul>` : '<div style="color:var(--muted)">No recent contacts</div>');
    container.appendChild(recent);
}

function renderActivity(resp){
    const container = document.getElementById('activity');
    container.innerHTML = '';
    if(!resp) return container.innerText = 'No data';
    // resp may include message, data (user), recentActivity
    const user = resp.data || null;
    const recent = resp.recentActivity || [];

    if(user){
        const header = document.createElement('div');
        header.innerHTML = `<div style="font-size:16px;color:var(--neon)"><strong>${user.firstName} ${user.lastName}</strong></div><div style="color:var(--muted)">Last login: ${user.lastLogin || 'N/A'}</div>`;
        container.appendChild(header);
    }

    if(!recent || recent.length === 0){
        const empty = document.createElement('div');
        empty.style.color = 'var(--muted)';
        empty.textContent = 'No recent activity';
        container.appendChild(empty);
        return;
    }

    // recent is groupBy createdAt — show simple bars
    recent.forEach(item => {
        const date = new Date(item.createdAt).toLocaleDateString();
        const count = item._count ? item._count.id : item.count || 0;
        const wrapper = document.createElement('div');
        wrapper.innerHTML = `<div style="display:flex;justify-content:space-between;color:var(--muted);font-size:13px"><div>${date}</div><div>${count}</div></div><div class="bar"><div class="fill" style="width:${Math.min(100, count*10)}%"></div></div>`;
        container.appendChild(wrapper);
    });
}
