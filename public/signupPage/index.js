const signupBtn = document.querySelector("#signup-btn");
const signinBtn = document.querySelector("#signin-btn");
const signupEmail = document.querySelector(".signup-email");
const signupPassword = document.querySelector(".signup-password");
const signinEmail = document.querySelector(".signin-email");
const signinPassword = document.querySelector(".signin-password");
const signUpButtonoverlay = document.getElementById('signUp');

signupBtn.addEventListener('click', async () => {
    const data = {
        email: signupEmail.value,
        password: signupPassword.value
    };

    const response = await fetch("http://localhost:3000/sign-up", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.msg === "User added successfully!") {
        const container = document.getElementById("container");
        container.classList.remove("right-panel-active");
    } else {
        alert(result.msg)
    }
});

signinBtn.addEventListener('click', async () => {
    const data = {
        email: signinEmail.value,
        password: signinPassword.value
    };

    const response = await fetch('http://localhost:3000/sign-in', {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data)
    })

    const result = await response.json();
    if (result.msg === "Login successful") {
        window.location.href = "/";
    } else {
        alert(result.msg);
    }
})
