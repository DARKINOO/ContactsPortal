//Login req
async function login(){
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({email, password})
    });

    const data = await res.json();

    document.getElementById("output").textContent = JSON.stringify(data,null, 2);

    if(data.token){
        localStorage.setItem('token', data.token);
        alert('Login successful! Token Saved');
            if(data.data.role === 'admin'){
                window.location.href = "/admin";
                return;
            } else{
            window.location.href = "/dashboard";
        }    
    }
}

//signup req
async function signup(){
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const role = document.getElementById('role').value;
    const password = document.getElementById('password').value;
   // const confirmPassword = document.getElementById('confirmPassword').value;
    
    console.log("Incoming signup body:", {firstName, lastName, email, role, password});

    const res = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({firstName, lastName, email, role, password})
    });

    console.log("Signup response status:", res.status);

    const data = await res.json();

    //document.getElementById("output").textContent = JSON.stringify(data,null, 2);

    if(data.token){
        localStorage.setItem('token', data.token);
        alert('Signup successful! Token Saved');
        window.location.href = "/dashboard";
    }
}

//Get Me req
async function getMe(){
    const token = localStorage.getItem('token');

    if(!token){
        alert('No token found! Please login first.');
        return;
    }

    const res = await fetch('http://localhost:3000/api/auth/me', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    const data = await res.json();

    document.getElementById("output").textContent = JSON.stringify(data,null, 2);
}