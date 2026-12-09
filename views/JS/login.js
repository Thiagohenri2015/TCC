// Efeito Parallax com o mouse
document.addEventListener("mousemove", (e) => {
  const bg = document.getElementById("parallaxBg");
  const x = (e.clientX / window.innerWidth - 0.6) * 20;
  const y = (e.clientY / window.innerHeight - 0.6) * 20;
  bg.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
});

// Validação de login
document
  .getElementById("loginForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    const response = await fetch("http://localhost:80/usuarios/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        usuario: { email, senha },
      }),
    });

    const result = await response.json();
    console.log(response);

    if (response.ok && result.status) {
      localStorage.setItem("token", result.token);
      window.location.href = "/menu";
    } else {
      document.getElementById("erro").textContent =
        result.msg || "Erro ao logar.";
    }
  });
