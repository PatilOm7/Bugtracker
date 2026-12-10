const BASE_URL = "http://localhost:8080/api/auth";

async function login() {

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const response = await fetch(`${BASE_URL}/login`,{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({
            username,
            password
        })
    });

    if(response.ok){

        const data = await response.json();

        localStorage.setItem("token",data.token);
        localStorage.setItem("username",username);

        window.location.href="bugs.html";

    }else{

        alert("Invalid Username or Password");

    }

}

async function register(){

    const username=document.getElementById("username").value;

    const password=document.getElementById("password").value;

    const response=await fetch(`${BASE_URL}/register`,{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            username,
            password
        })

    });

    if(response.ok){

        alert("Registration Successful!");

        window.location.href="index.html";

    }else{

        const msg=await response.text();

        alert(msg);

    }

}