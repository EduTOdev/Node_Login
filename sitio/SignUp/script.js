const API_URL = "http://localhost:3000/api";

const inputUsername = document.getElementById("Username");
const inputPassword = document.getElementById("Password");
const inputPasswordRepeat = document.getElementById("PasswordRepeat");

const btnSend = document.getElementById("Send");

const spanMsg = document.getElementById("msg");

btnSend.addEventListener("click", async () => {
    try {
        const response = await fetch(`${API_URL}/sign-up`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: inputUsername.value,
                password: inputPassword.value,
                password_repeat: inputPasswordRepeat.value
            })
        });

        const data = await response.json();

        spanMsg.textContent = data.message;

        if (response.ok) {
            window.location.href = "/sitio/Login/";
        }
    } catch (error) {
        spanMsg.textContent = error;
        console.log(error);
    }
});