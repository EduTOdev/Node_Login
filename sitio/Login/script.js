const API_URL = "http://localhost:3000/api";

const inputUsername = document.getElementById("Username");
const inputPassword = document.getElementById("Password");

const btnSend = document.getElementById("Send");

const spanMsg = document.getElementById("msg");

btnSend.addEventListener("click", async () => {
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: inputUsername.value,
                password: inputPassword.value,
            })
        });

        const data = await response.json();

        spanMsg.textContent = data.message;

        if (response.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            window.location.href = "/sitio/Productos/";
        }
    } catch (error) {
        spanMsg.textContent = error;
        console.log(error);
    }
});