/* =========================
   API USER MANAGER
========================= */

const apiForm =
document.getElementById("apiForm");

const userList =
document.getElementById("userList");

/* FETCH USERS */

async function fetchUsers(){

    try{

        const response =
        await fetch("/api/users");

        const users =
        await response.json();

        if(userList){

            userList.innerHTML = "";

            users.forEach(user => {

                userList.innerHTML += `

                <div class="user-card">

                    <div>

                        <h3>${user.name}</h3>

                        <p>${user.email}</p>

                    </div>

                    <button onclick="deleteUser(${user.id})">

                        Delete

                    </button>

                </div>
                `;
            });
        }

    }

    catch(err){

        console.log(err);
    }
}

/* ADD USER */

if(apiForm){

apiForm.addEventListener(

"submit",

async (e)=>{

e.preventDefault();

const name =
document.getElementById("apiName").value;

const email =
document.getElementById("apiEmail").value;

await fetch("/api/users",{

    method:"POST",

    headers:{
        "Content-Type":"application/json"
    },

    body:JSON.stringify({

        name,
        email
    })

});

apiForm.reset();

fetchUsers();

});

}

/* DELETE USER */

async function deleteUser(id){

    await fetch(`/api/users/${id}`,{

        method:"DELETE"
    });

    fetchUsers();
}

/* INITIAL LOAD */

fetchUsers();

/* =========================
   AUTH REGISTER
========================= */

const registerForm =
document.getElementById("registerForm");

if(registerForm){

registerForm.addEventListener(

"submit",

async (e)=>{

e.preventDefault();

const name =
document.getElementById("registerName").value;

const email =
document.getElementById("registerEmail").value;

const password =
document.getElementById("registerPassword").value;

const response =
await fetch("/auth/register",{

    method:"POST",

    headers:{
        "Content-Type":"application/json"
    },

    body:JSON.stringify({

        name,
        email,
        password
    })

});

const data =
await response.json();

alert(data.message);

});

}

/* =========================
   LOGIN
========================= */

const loginForm =
document.getElementById("loginForm");

if(loginForm){

loginForm.addEventListener(

"submit",

async (e)=>{

e.preventDefault();

const email =
document.getElementById("loginEmail").value;

const password =
document.getElementById("loginPassword").value;

const response =
await fetch("/auth/login",{

    method:"POST",

    headers:{
        "Content-Type":"application/json"
    },

    body:JSON.stringify({

        email,
        password
    })

});

const data =
await response.json();

if(data.token){

    localStorage.setItem(
        "token",
        data.token
    );
}

alert(data.message);

});

}

/* =========================
   GITHUB API
========================= */

const githubForm =
document.getElementById("githubForm");

const githubResult =
document.getElementById("githubResult");

if(githubForm){

githubForm.addEventListener(

"submit",

async (e)=>{

e.preventDefault();

const username =
document.getElementById(
"githubUsername"
).value;

try{

    const response =
    await fetch(

    `https://api.github.com/users/${username}`

    );

    const data =
    await response.json();

    if(data.message === "Not Found"){

        githubResult.innerHTML =

        `<p>User Not Found</p>`;

        return;
    }

    githubResult.innerHTML =

    `
    <div class="user-card">

        <div>

            <img
            src="${data.avatar_url}"
            width="90"
            style="
            border-radius:50%;
            margin-bottom:15px;
            ">

            <h3>${data.name || data.login}</h3>

            <p>${data.bio || "No Bio Available"}</p>

            <p>
            Followers:
            ${data.followers}
            </p>

            <p>
            Public Repos:
            ${data.public_repos}
            </p>

            <a
            href="${data.html_url}"
            target="_blank">

            Visit GitHub

            </a>

        </div>

    </div>
    `;

}

catch(err){

    console.log(err);

    githubResult.innerHTML =

    `<p>GitHub API Error</p>`;
}

});

}