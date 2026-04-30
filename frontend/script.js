// LOGIN
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await axios.post("http://127.0.0.1:3000/auth/login", {
      email: email,
      password: password
    });

    console.log("RESPONSE:", res.data);

    if (!res.data.success) {
      alert("Login gagal dari backend");
      return;
    }

    const token = res.data.payload.token;

    if (!token) {
      alert("Token tidak ditemukan!");
      return;
    }

    localStorage.setItem("token", token);

    alert("Login berhasil!");
    window.location.href = "dashboard.html";

  } catch (err) {
    console.log("FULL ERROR:", err);
    console.log("RESPONSE ERROR:", err.response);

    if (err.response) {
      alert("ERROR: " + JSON.stringify(err.response.data));
    } else {
      alert("ERROR: Tidak bisa connect ke backend");
    }
  }
}


// GET PRODUCTS 
async function getProducts() {
  const token = localStorage.getItem("token");

  try {
    const res = await axios.get("http://127.0.0.1:3000/items", {
      headers: {
        Authorization: "Bearer " + token
      }
    });

    const list = document.getElementById("list");
    list.innerHTML = "";

    res.data.payload.forEach(item => {
      const li = document.createElement("li");

      li.innerHTML = `
        <div class="card">
          <h3>${item.name}</h3>
          <p>Harga: ${item.price}</p>
          <p>Stock: ${item.stock}</p>

          <button disabled>
            Beli
          </button>
        </div>
      `;

      list.appendChild(li);
    });

  } catch (err) {
    alert("Gagal load barang");
    console.log(err);
  }
}

async function buyItem(itemId) {
  const token = localStorage.getItem("token");

  if (!token) {
    alert("Login dulu!");
    window.location.href = "login.html";
    return;
  }

  try {
    const res = await axios.post(
      "http://127.0.0.1:3000/transaction/create",
      {
        item_id: itemId,
        quantity: 1,
        description: "Pembelian dari dashboard"
      },
      {
        headers: {
          Authorization: "Bearer " + token
        }
      }
    );

    alert("Berhasil beli barang!");

  } catch (err) {
    console.log(err);

    if (err.response) {
      alert("❌ " + err.response.data.message);
    } else {
      alert("Gagal connect ke backend");
    }
  }
}

//  LOGOUT 
function logout() {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}

//  REGISTER 
async function register() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await axios.post("http://127.0.0.1:3000/user/register", {
      name: name,
      username: email.split("@")[0],
      email: email,
      phone: "08123456789",
      password: password
    });

    if (res.data.success) {
      alert("Register berhasil!");
      window.location.href = "login.html";
    }

  } catch (err) {
    if (err.response) {
      alert("ERROR: " + err.response.data.message);
    } else {
      alert("Tidak bisa connect ke backend");
    }
  }
}