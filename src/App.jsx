import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./App.css";

/* =========================================================
   VALIDATION
========================================================= */

function validateEmail(email) {
  if (email === "") return "Enter mail id";

  if (!email.includes("@")) return "@ missing";

  const parts = email.split("@");

  if (parts.length !== 2 || parts[0] === "") {
    return "Enter username before @";
  }

  const domain = parts[1].split(".");

  if (!domain[0]) return "Enter domain name";

  if (!domain[1]) return "Enter top level domain";

  if (!["gmail", "yahoo", "outlook"].includes(domain[0])) {
    return "Invalid domain";
  }

  if (!["com", "in", "co", "org"].includes(domain[1])) {
    return "Invalid TLD";
  }

  return "";
}

function validatePassword(password) {
  if (!password) return "Enter password";

  if (password.length < 6) {
    return "Password must be at least 6 characters";
  }

  if (!/[A-Za-z]/.test(password)) {
    return "Must include a letter";
  }

  if (!/[0-9]/.test(password)) {
    return "Must include a number";
  }

  if (!/[A-Z]/.test(password)) {
    return "Must include at least one CAPITAL letter";
  }

  return "";
}

/* =========================================================
   INITIAL MENU
========================================================= */

const INITIAL_MENU = {
  breakfast: [
    { name: "Idli", price: 40, stock: 5 },
    { name: "Dosa", price: 60, stock: 4 },
    { name: "Pongal", price: 70, stock: 6 },
    { name: "Upma", price: 50, stock: 5 },
    { name: "Poori", price: 65, stock: 4 },
    { name: "Vada", price: 30, stock: 8 }
  ],

  lunch: [
    { name: "Meals", price: 120, stock: 5 },
    { name: "Fried Rice", price: 130, stock: 4 },
    { name: "Veg Biryani", price: 150, stock: 3 },
    { name: "Curd Rice", price: 80, stock: 6 },
    { name: "Parotta Combo", price: 110, stock: 5 },
    { name: "Chapati Set", price: 100, stock: 6 }
  ],

  dinner: [
    { name: "Pizza", price: 250, stock: 3 },
    { name: "Burger", price: 120, stock: 5 },
    { name: "Noodles", price: 140, stock: 4 },
    { name: "Pasta", price: 180, stock: 3 },
    { name: "Chicken Roll", price: 130, stock: 4 },
    { name: "Grilled Sandwich", price: 110, stock: 6 }
  ],

  desserts: [
    { name: "Ice Cream", price: 80, stock: 2 },
    { name: "Gulab Jamun", price: 60, stock: 5 },
    { name: "Brownie", price: 90, stock: 4 },
    { name: "Falooda", price: 100, stock: 3 },
    { name: "Milkshake", price: 120, stock: 4 },
    { name: "Cupcake", price: 70, stock: 6 }
  ]
};

/* =========================================================
   FORGOT PASSWORD
========================================================= */

function ForgotPassword({ users, setUsers, switchMode }) {
  const [email, setEmail] = useState("");
  const [answer, setAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);

  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  const verify = () => {
    if (!email) {
      alert("Enter email");
      return;
    }

    const emailError = validateEmail(email);

    if (emailError) {
      alert(emailError);
      return;
    }

    if (!user) {
      alert("User not found");
      return;
    }

    setStep(2);
  };

  const resetPassword = async () => {
    if (!user) return;

    if (!answer) {
      alert("Enter your answer");
      return;
    }

    if (
      (user.securityAnswer || "").toLowerCase() !==
      answer.toLowerCase()
    ) {
      alert("Wrong answer");
      return;
    }

    const passwordError = validatePassword(newPassword);

    if (passwordError) {
      alert(passwordError);
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/api/reset-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            newPassword
          })
        }
      );

      if (!res.ok) {
        const msg = await res.text();
        alert(msg || "Password reset failed");
        return;
      }

      setUsers(
        users.map((u) =>
          u.email === email
            ? { ...u, password: newPassword }
            : u
        )
      );

      alert("Password updated successfully");
      switchMode();
    } catch (err) {
      console.error(err);
      alert(
        "Cannot connect to backend. Make sure server.js is running on port 5000."
      );
    }
  };

  return (
    <div className="card login-box">
      <h2>Forgot Password</h2>

      {step === 1 && (
        <>
          <input
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button onClick={verify}>Next</button>
        </>
      )}

      {step === 2 && user && (
        <>
          <p>
            <strong>Question:</strong> Favourite animal?
          </p>

          <input
            placeholder="Your answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />

          <input
            placeholder="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <button onClick={resetPassword}>
            Reset Password
          </button>
        </>
      )}

      <p className="link" onClick={switchMode}>
        Back to Login
      </p>
    </div>
  );
}

/* =========================================================
   APP
========================================================= */

export default function App() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [menu, setMenu] = useState(INITIAL_MENU);
  const [reservations, setReservations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [meeting, setMeeting] = useState(null);

  /* Load users from backend */
  useEffect(() => {
    fetch("http://localhost:5000/api/users")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load users");
        }

        return res.json();
      })
      .then((data) => {
        setUsers(data);
      })
      .catch((err) => {
        console.error("Users loading error:", err);
      });
  }, []);

  return !user ? (
    <div className="center-screen">
      <Auth
        setUser={setUser}
        users={users}
        setUsers={setUsers}
      />
    </div>
  ) : (
    <div className="container">
      <h1>LIK DINER</h1>

      <Dashboard
        user={user}
        setUser={setUser}
        menu={menu}
        setMenu={setMenu}
        reservations={reservations}
        setReservations={setReservations}
        reviews={reviews}
        setReviews={setReviews}
        orders={orders}
        setOrders={setOrders}
        users={users}
        setUsers={setUsers}
        meeting={meeting}
        setMeeting={setMeeting}
      />
    </div>
  );
}

/* =========================================================
   AUTH
========================================================= */

function Auth({ setUser, users, setUsers }) {
  const [mode, setMode] = useState("login");

  if (mode === "login") {
    return (
      <Login
        setUser={setUser}
        users={users}
        switchMode={() => setMode("register")}
        setMode={setMode}
      />
    );
  }

  if (mode === "register") {
    return (
      <Register
        setUsers={setUsers}
        users={users}
        switchMode={() => setMode("login")}
      />
    );
  }

  if (mode === "forgot") {
    return (
      <ForgotPassword
        users={users}
        setUsers={setUsers}
        switchMode={() => setMode("login")}
      />
    );
  }

  return null;
}

/* =========================================================
   LOGIN
========================================================= */

function Login({
  setUser,
  users,
  switchMode,
  setMode
}) {
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "user"
  });

  const login = async () => {
    const err = validateEmail(form.email);

    if (err) {
      alert(err);
      return;
    }

    if (!form.password) {
      alert("Enter password");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/api/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: form.email,
            password: form.password
          })
        }
      );

      if (!res.ok) {
        const msg = await res.text();
        alert(msg || "Login failed");
        return;
      }

      const userData = await res.json();

      if (userData.role !== form.role) {
        alert(
          `Role mismatch. You are not registered as ${form.role}`
        );
        return;
      }

      setUser(userData);
    } catch (err) {
      console.error("Login error:", err);

      alert(
        "Server error. Make sure backend is running on http://localhost:5000"
      );
    }
  };

  return (
    <div className="card login-box">
      <h1 className="main-title">LIK Diner</h1>

      <p className="sub-title">Welcome Back</p>

      <h2>Login</h2>

      <input
        placeholder="Email"
        value={form.email}
        onChange={(e) =>
          setForm({
            ...form,
            email: e.target.value
          })
        }
      />

      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) =>
          setForm({
            ...form,
            password: e.target.value
          })
        }
      />

      <select
        className="role-select"
        value={form.role}
        onChange={(e) =>
          setForm({
            ...form,
            role: e.target.value
          })
        }
      >
        <option value="user">User</option>
        <option value="employee">Employee</option>
        <option value="admin">Admin</option>
      </select>

      <button onClick={login}>Login</button>

      <p className="link" onClick={switchMode}>
        Create account
      </p>

      <p
        className="link"
        onClick={() => setMode("forgot")}
      >
        Forgot Password?
      </p>
    </div>
  );
}

/* =========================================================
   REGISTER
========================================================= */

function Register({
  setUsers,
  users,
  switchMode
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    securityAnswer: "",
    role: "user"
  });

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const register = async () => {
    if (
      !form.name ||
      !form.email ||
      !form.password ||
      !form.phone ||
      !form.address ||
      !form.securityAnswer
    ) {
      alert("Fill all fields");
      return;
    }

    const emailErr = validateEmail(form.email);

    if (emailErr) {
      setEmailError(emailErr);
      return;
    }

    const passErr = validatePassword(form.password);

    if (passErr) {
      setPasswordError(passErr);
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/api/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      if (!res.ok) {
        const msg = await res.text();
        alert(msg || "Registration failed");
        return;
      }

      const newUser = {
        ...form
      };

      setUsers([...users, newUser]);

      alert("Registered successfully");

      switchMode();
    } catch (err) {
      console.error("Register error:", err);

      alert(
        "Server error. Make sure backend is running on http://localhost:5000"
      );
    }
  };

  return (
    <div className="card login-box">
      <h2>Register</h2>

      <input
        placeholder="Name"
        value={form.name}
        onChange={(e) =>
          setForm({
            ...form,
            name: e.target.value
          })
        }
      />

      <input
        placeholder="Email"
        value={form.email}
        onChange={(e) => {
          const value = e.target.value;

          setForm({
            ...form,
            email: value
          });

          setEmailError(validateEmail(value));
        }}
      />

      <p style={{ color: "red" }}>
        {emailError}
      </p>

      <input
        placeholder="Password"
        type="password"
        value={form.password}
        onChange={(e) => {
          const value = e.target.value;

          setForm({
            ...form,
            password: value
          });

          setPasswordError(
            validatePassword(value)
          );
        }}
      />

      <p style={{ color: "red" }}>
        {passwordError}
      </p>

      <input
        placeholder="Phone"
        value={form.phone}
        onChange={(e) =>
          setForm({
            ...form,
            phone: e.target.value
          })
        }
      />

      <input
        placeholder="Address"
        value={form.address}
        onChange={(e) =>
          setForm({
            ...form,
            address: e.target.value
          })
        }
      />

      <input
        placeholder="Favourite animal (security question)"
        value={form.securityAnswer}
        onChange={(e) =>
          setForm({
            ...form,
            securityAnswer: e.target.value
          })
        }
      />

      <button onClick={register}>
        Register
      </button>

      <p className="link" onClick={switchMode}>
        Back to Login
      </p>
    </div>
  );
}

/* =========================================================
   DASHBOARD
========================================================= */

function Dashboard(props) {
  const {
    user,
    setUser
  } = props;

  return (
    <>
      <div className="top-bar">
        <span>
          Welcome,{" "}
          {user.name ||
            user.email.split("@")[0]}
        </span>

        <button onClick={() => setUser(null)}>
          Logout
        </button>
      </div>

      {user.role === "admin" && (
        <Admin {...props} />
      )}

      {user.role === "employee" && (
        <Employee {...props} />
      )}

      {user.role === "user" && (
        <User {...props} />
      )}
    </>
  );
}

/* =========================================================
   USER
========================================================= */

function User({
  menu,
  setMenu,
  user,
  reservations,
  setReservations,
  reviews,
  setReviews,
  orders,
  setOrders
}) {
  useEffect(() => {
    fetch(
      "http://localhost:5000/api/reservations"
    )
      .then((res) => res.json())
      .then((data) => setReservations(data))
      .catch((err) =>
        console.error(
          "Reservation loading error:",
          err
        )
      );
  }, [setReservations]);

  useEffect(() => {
    fetch(
      "http://localhost:5000/api/orders"
    )
      .then((res) => res.json())
      .then((data) => setOrders(data))
      .catch((err) =>
        console.error(
          "Order loading error:",
          err
        )
      );
  }, [setOrders]);

  const [page, setPage] = useState("menu");
  const [tab, setTab] = useState("breakfast");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const [form, setForm] = useState({
    date: "",
    time: "",
    guests: ""
  });

  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);

  const addToCart = (item) => {
    const exist = cart.find(
      (c) => c.name === item.name
    );

    const currentQty = exist ? exist.qty : 0;

    if (currentQty >= item.stock) {
      alert("No more stock available");
      return;
    }

    if (exist) {
      const updated = cart.map((c) =>
        c.name === item.name
          ? { ...c, qty: c.qty + 1 }
          : c
      );

      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          ...item,
          qty: 1
        }
      ]);
    }
  };

  const changeQty = (name, val) => {
    const updatedCart = cart
      .map((c) => {
        if (c.name !== name) {
          return c;
        }

        const itemInMenu = Object.values(menu)
          .flat()
          .find((i) => i.name === name);

        if (!itemInMenu) {
          return c;
        }

        if (
          val === 1 &&
          c.qty >= itemInMenu.stock
        ) {
          alert("No more stock available");
          return c;
        }

        const newQty = c.qty + val;

        if (newQty <= 0) {
          return null;
        }

        return {
          ...c,
          qty: newQty
        };
      })
      .filter(Boolean);

    setCart(updatedCart);
  };

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();

    if (code === "SAVE10") {
      setDiscount(10);
      alert("10% discount applied");
    } else if (code === "SAVE20") {
      setDiscount(20);
      alert("20% discount applied");
    } else {
      setDiscount(0);
      alert("Invalid coupon");
    }
  };

  const cancelBooking = (id) => {
    setReservations(
      reservations.filter(
        (r) => r.id !== id
      )
    );
  };

  const MAX_RESERVATIONS_PER_SLOT = 5;

  const bookTable = async () => {
    if (
      !form.date ||
      !form.time ||
      !form.guests
    ) {
      alert("Fill all fields");
      return;
    }

    const sameSlot = reservations.filter(
      (r) =>
        r.date === form.date &&
        r.time === form.time &&
        r.status !== "Rejected"
    );

    if (
      sameSlot.length >=
      MAX_RESERVATIONS_PER_SLOT
    ) {
      alert(
        "Max 5 reservations reached for this time slot"
      );
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/reservations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user: user.email,
            date: form.date,
            time: form.time,
            guests: form.guests
          })
        }
      );

      if (!response.ok) {
        const msg = await response.text();
        alert(msg || "Reservation failed");
        return;
      }

      const res = await fetch(
        "http://localhost:5000/api/reservations"
      );

      const data = await res.json();

      setReservations(data);

      alert("Reservation successful");

      setPage("bookings");

      setForm({
        date: "",
        time: "",
        guests: ""
      });
    } catch (err) {
      console.error(err);

      alert(
        "Cannot connect to backend."
      );
    }
  };

  const subtotal = cart.reduce(
    (sum, item) =>
      sum + item.qty * item.price,
    0
  );

  const tax = Math.round(
    subtotal * 0.05
  );

  const delivery =
    subtotal > 0 ? 20 : 0;

  const discountAmount =
    ((subtotal + tax + delivery) *
      discount) /
    100;

  const total =
    subtotal +
    tax +
    delivery -
    discountAmount;

  const submitReview = (order) => {
    const text =
      order.reviewTextInput || "";

    const rating =
      order.reviewRatingInput || 5;

    if (!text) {
      alert("Write review");
      return;
    }

    setReviews([
      ...reviews,
      {
        user: user.email,
        text,
        rating: Number(rating),
        date: new Date().toLocaleString()
      }
    ]);

    setOrders(
      orders.map((o) =>
        o.id === order.id
          ? {
              ...o,
              reviewed: true
            }
          : o
      )
    );

    alert("Review submitted!");
  };

  const pay = async () => {
    if (cart.length === 0) {
      return;
    }

    try {
      const updatedMenu = {
        ...menu
      };

      cart.forEach((cartItem) => {
        Object.keys(updatedMenu).forEach(
          (category) => {
            updatedMenu[category] =
              updatedMenu[category].map(
                (item) => {
                  if (
                    item.name ===
                    cartItem.name
                  ) {
                    return {
                      ...item,
                      stock:
                        item.stock -
                        cartItem.qty
                    };
                  }

                  return item;
                }
              );
          }
        );
      });

      setMenu(updatedMenu);

      const response = await fetch(
        "http://localhost:5000/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user: user.email,
            total,
            date: new Date().toLocaleString(),
            items: cart,
            status: "Pending",
            refunded: false,
            reviewed: false
          })
        }
      );

      if (!response.ok) {
        const msg = await response.text();
        alert(msg || "Order failed");
        return;
      }

      alert("Payment Successful!");

      const ordersResponse =
        await fetch(
          "http://localhost:5000/api/orders"
        );

      const ordersData =
        await ordersResponse.json();

      setOrders(ordersData);

      setDiscount(0);
      setCoupon("");
      setCart([]);
      setShowCart(false);
    } catch (err) {
      console.error(err);

      alert(
        "Cannot connect to backend."
      );
    }
  };

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}

      <div className="sidebar">
        <h2>User</h2>

        <button
          onClick={() =>
            setPage("menu")
          }
        >
          Menu
        </button>

        <button
          onClick={() =>
            setPage("reserve")
          }
        >
          Reserve
        </button>

        <button
          onClick={() =>
            setPage("bookings")
          }
        >
          Bookings
        </button>

        <button
          onClick={() =>
            setPage("orders")
          }
        >
          Orders
        </button>

        <button
          onClick={() =>
            setPage("profile")
          }
        >
          Profile
        </button>

        <button
          onClick={() =>
            setPage("celeb")
          }
        >
          Celebrity Visits
        </button>
      </div>

      {/* CONTENT */}

      <div className="admin-content">

        {/* CELEBRITIES */}

        {page === "celeb" && (
          <>
            <h2>Celebrity Visits</h2>

            <div className="celebrity-grid">
              {[
                {
                  name: "Rajinikanth",
                  img: "https://images.bhaskarassets.com/web2images/521/2025/10/05/whatsapp-image-2025-10-05-at-55415-pm_1759667361.jpeg"
                },
                {
                  name: "Kamal",
                  img: "https://www.theleonews.com/en/wp-content/uploads/2020/11/Kamal-Haasan-Vikram.jpg"
                },
                {
                  name: "Vijay",
                  img: "https://sund-images.sunnxt.com/62020/640x360_a9c1ac13-a7b6-44ae-ba08-4c0be844f127.jpg"
                },
                {
                  name: "Karthi",
                  img: "https://th.bing.com/th/id/R.0f996345a34b8e37c013ba89d49c2309?rik=VEHfut7xkJJSZg&riu=http%3a%2f%2fkuppanna.com%2fcdn%2fshop%2farticles%2fkaithi.jpg%3fv%3d1646733768&ehk=SgJAG0jGi7GU%2blI1xXUCgJB3a%2fe6pj2LkIOY0JhFuyU%3d&risl=&pid=ImgRaw&r=0"
                }
              ].map((c, i) => (
                <div
                  key={i}
                  className="celebrity-card"
                >
                  <img
                    src={c.img}
                    alt={c.name}
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/200";
                    }}
                  />

                  <h4>{c.name}</h4>
                </div>
              ))}
            </div>
          </>
        )}

        {/* MENU */}

        {page === "menu" && (
          <>
            <h2>Menu</h2>

            <div className="tab-bar">
              {Object.keys(menu).map(
                (category) => (
                  <button
                    key={category}
                    onClick={() =>
                      setTab(category)
                    }
                    className={
                      tab === category
                        ? "active-tab"
                        : ""
                    }
                  >
                    {category}
                  </button>
                )
              )}
            </div>

            {menu[tab].map(
              (item, i) => (
                <div
                  key={i}
                  className="menu-card"
                >
                  <span>
                    {item.name} ₹
                    {item.price}
                  </span>

                  <button
                    onClick={() =>
                      addToCart(item)
                    }
                  >
                    Add
                  </button>
                </div>
              )
            )}
          </>
        )}

        {/* PROFILE */}

        {page === "profile" && (
          <>
            <h2>User Profile</h2>

            <div className="profile-card">
              <div>
                <strong>Name:</strong>{" "}
                {user.name ||
                  "Not provided"}
              </div>

              <div>
                <strong>Email:</strong>{" "}
                {user.email}
              </div>

              <div>
                <strong>Phone:</strong>{" "}
                {user.phone ||
                  "Not provided"}
              </div>

              <div>
                <strong>Address:</strong>{" "}
                {user.address ||
                  "Not provided"}
              </div>
            </div>
          </>
        )}

        {/* RESERVE */}

        {page === "reserve" && (
          <>
            <h2>Reserve</h2>

            <input
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm({
                  ...form,
                  date: e.target.value
                })
              }
            />

            <input
              type="time"
              value={form.time}
              onChange={(e) =>
                setForm({
                  ...form,
                  time: e.target.value
                })
              }
            />

            <input
              placeholder="Guests"
              value={form.guests}
              onChange={(e) =>
                setForm({
                  ...form,
                  guests: e.target.value
                })
              }
            />

            <button onClick={bookTable}>
              Reserve
            </button>
          </>
        )}

        {/* BOOKINGS */}

        {page === "bookings" && (
          <>
            <h2>My Bookings</h2>

            {reservations.filter(
              (r) =>
                r.user === user.email
            ).length === 0 && (
              <p>No bookings yet.</p>
            )}

            {reservations
              .filter(
                (r) =>
                  r.user === user.email
              )
              .map((r) => (
                <div
                  key={r.id}
                  className="booking-card"
                >
                  <div className="booking-info">
                    <div>
                      <strong>Date:</strong>{" "}
                      {r.date}
                    </div>

                    <div>
                      <strong>Time:</strong>{" "}
                      {r.time}
                    </div>

                    <div>
                      <strong>Guests:</strong>{" "}
                      {r.guests}
                    </div>

                    <div>
                      <strong>Status:</strong>{" "}

                      <span
                        style={{
                          marginLeft: 6,
                          color:
                            r.status ===
                            "Approved"
                              ? "green"
                              : r.status ===
                                "Rejected"
                              ? "red"
                              : "orange"
                        }}
                      >
                        {r.status}
                      </span>
                    </div>
                  </div>

                  <button
                    className="btn delete"
                    onClick={() =>
                      cancelBooking(r.id)
                    }
                  >
                    Cancel
                  </button>
                </div>
              ))}
          </>
        )}

        {/* ORDERS */}

        {page === "orders" && (
          <>
            <h2>Order History</h2>

            {orders
              .filter(
                (o) =>
                  o.user === user.email
              )
              .map((o, i) => (
                <div
                  key={i}
                  className="order-card"
                >
                  <div className="order-header">
                    <span>
                      {o.date}
                    </span>

                    <strong>
                      ₹{o.total}
                    </strong>
                  </div>

                  <div className="order-items">
                    {o.items.map(
                      (item, idx) => (
                        <div
                          key={idx}
                          className="order-item"
                        >
                          {item.name} ×{" "}
                          {item.qty}
                        </div>
                      )
                    )}

                    <div
                      style={{
                        marginTop: "5px"
                      }}
                    >
                      Status:

                      <span
                        style={{
                          marginLeft: "8px",
                          padding:
                            "4px 10px",
                          borderRadius:
                            "10px",
                          color: "white",
                          background:
                            (o.status ||
                              "Pending") ===
                            "Accepted"
                              ? "green"
                              : (o.status ||
                                  "Pending") ===
                                "Rejected"
                              ? "red"
                              : "orange"
                        }}
                      >
                        {o.status ||
                          "Pending"}
                      </span>
                    </div>

                    {o.status ===
                      "Rejected" &&
                      o.refunded && (
                        <div
                          style={{
                            color: "green",
                            marginTop: "6px"
                          }}
                        >
                          ₹{o.total} refunded
                        </div>
                      )}
                  </div>

                  {o.status ===
                    "Accepted" &&
                    !o.reviewed && (
                      <div
                        style={{
                          marginTop:
                            "10px"
                        }}
                      >
                        <textarea
                          placeholder="Write review..."
                          onChange={(e) => {
                            o.reviewTextInput =
                              e.target.value;
                          }}
                        />

                        <select
                          onChange={(e) => {
                            o.reviewRatingInput =
                              e.target.value;
                          }}
                        >
                          <option value="5">
                            ⭐ 5
                          </option>

                          <option value="4">
                            ⭐ 4
                          </option>

                          <option value="3">
                            ⭐ 3
                          </option>

                          <option value="2">
                            ⭐ 2
                          </option>

                          <option value="1">
                            ⭐ 1
                          </option>
                        </select>

                        <button
                          className="btn add"
                          onClick={() =>
                            submitReview(o)
                          }
                        >
                          Submit Review
                        </button>
                      </div>
                    )}
                </div>
              ))}
          </>
        )}
      </div>

      {/* CART BUTTON */}

      <button
        className="cart-btn"
        onClick={() =>
          setShowCart(true)
        }
      >
        🛒 {cart.length}
      </button>

      {/* CART DRAWER */}

      <div
        className={`cart-drawer ${
          showCart ? "open" : ""
        }`}
      >
        <div className="drawer-header">
          <h3>Cart</h3>

          <button
            onClick={() =>
              setShowCart(false)
            }
          >
            ❌
          </button>
        </div>

        <div className="drawer-content">
          {cart.length === 0 ? (
            <p>No items</p>
          ) : (
            cart.map((c, i) => (
              <div
                key={i}
                className="bill-row"
              >
                <span>{c.name}</span>

                <div className="qty-control">
                  <button
                    onClick={() =>
                      changeQty(
                        c.name,
                        -1
                      )
                    }
                  >
                    -
                  </button>

                  <span>{c.qty}</span>

                  <button
                    onClick={() =>
                      changeQty(
                        c.name,
                        1
                      )
                    }
                  >
                    +
                  </button>
                </div>

                <span>
                  ₹
                  {c.qty * c.price}
                </span>
              </div>
            ))
          )}
        </div>

        {/* COUPON */}

        {cart.length > 0 && (
          <div className="coupon-section">
            <input
              placeholder="Enter coupon code"
              value={coupon}
              onChange={(e) =>
                setCoupon(
                  e.target.value
                )
              }
            />

            <button
              onClick={applyCoupon}
            >
              Apply
            </button>
          </div>
        )}

        {/* BILL */}

        <div className="drawer-footer">
          <div className="bill-details">

            <div className="bill-row">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>

            <div className="bill-row">
              <span>GST (5%)</span>
              <span>₹{tax}</span>
            </div>

            <div className="bill-row">
              <span>Delivery</span>
              <span>₹{delivery}</span>
            </div>

            {discount > 0 && (
              <div
                className="bill-row"
                style={{
                  color: "green"
                }}
              >
                <span>Discount</span>
                <span>
                  {discount}%
                </span>
              </div>
            )}

            <div className="bill-row total">
              <strong>Total</strong>
              <strong>
                ₹{total}
              </strong>
            </div>
          </div>

          {/* PAY */}

          {cart.length > 0 && (
            <button
              className="pay-btn"
              onClick={pay}
            >
              Pay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   ADMIN
========================================================= */

function Admin({
  menu,
  setMenu,
  reservations,
  setReservations,
  reviews,
  orders,
  setOrders,
  users,
  setUsers,
  meeting,
  setMeeting
}) {
  useEffect(() => {
    fetch(
      "http://localhost:5000/api/orders"
    )
      .then((res) => res.json())
      .then((data) => setOrders(data))
      .catch((err) =>
        console.error(err)
      );
  }, [setOrders]);

  useEffect(() => {
    fetch(
      "http://localhost:5000/api/reservations"
    )
      .then((res) => res.json())
      .then((data) =>
        setReservations(data)
      )
      .catch((err) =>
        console.error(err)
      );
  }, [setReservations]);

  const [page, setPage] =
    useState("menu");

  const [search, setSearch] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    salary: ""
  });

  const [meetingForm, setMeetingForm] =
    useState({
      date: "",
      time: ""
    });

  const editItem = (
    category,
    index
  ) => {
    const price =
      prompt("Price");

    const stock =
      prompt("Stock");

    if (
      price === null ||
      stock === null
    ) {
      return;
    }

    const updated = {
      ...menu
    };

    updated[category] = [
      ...updated[category]
    ];

    updated[category][index] = {
      ...updated[category][index],
      price: Number(price),
      stock: Number(stock)
    };

    setMenu(updated);
  };

  const addItem = (category) => {
    const name =
      prompt("Name");

    const price =
      prompt("Price");

    const stock =
      prompt("Stock");

    if (
      !name ||
      price === null ||
      stock === null
    ) {
      return;
    }

    const updated = {
      ...menu
    };

    updated[category] = [
      ...updated[category],
      {
        name,
        price: Number(price),
        stock: Number(stock)
      }
    ];

    setMenu(updated);
  };

  const deleteItem = (
    category,
    index
  ) => {
    const updated = {
      ...menu
    };

    updated[category] =
      updated[category].filter(
        (_, i) => i !== index
      );

    setMenu(updated);
  };

  const updateStatus = async (
    id,
    status
  ) => {
    try {
      await fetch(
        `http://localhost:5000/api/reservations/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            status
          })
        }
      );

      const res = await fetch(
        "http://localhost:5000/api/reservations"
      );

      const data = await res.json();

      setReservations(data);
    } catch (err) {
      console.error(err);
      alert(
        "Cannot connect to backend."
      );
    }
  };

  const createEmployee =
    async () => {
      if (
        Object.values(form).some(
          (v) => !v
        )
      ) {
        alert("Fill all fields");
        return;
      }

      const emailError =
        validateEmail(
          form.email
        );

      if (emailError) {
        alert(emailError);
        return;
      }

      const passwordError =
        validatePassword(
          form.password
        );

      if (passwordError) {
        alert(passwordError);
        return;
      }

      if (
        users.find(
          (u) =>
            u.email.toLowerCase() ===
            form.email.toLowerCase()
        )
      ) {
        alert("User already exists");
        return;
      }

      const newEmp = {
        ...form,
        role: "employee",
        salary: Number(
          form.salary
        )
      };

      try {
        const response =
          await fetch(
            "http://localhost:5000/api/register",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json"
              },
              body: JSON.stringify(
                newEmp
              )
            }
          );

        if (!response.ok) {
          const msg =
            await response.text();

          alert(
            msg ||
              "Employee creation failed"
          );

          return;
        }

        setUsers([
          ...users,
          newEmp
        ]);

        alert(
          "Employee added successfully"
        );

        setForm({
          name: "",
          email: "",
          password: "",
          phone: "",
          address: "",
          salary: ""
        });

        setShowForm(false);
      } catch (err) {
        console.error(err);

        alert(
          "Cannot connect to backend."
        );
      }
    };

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}

      <div className="sidebar">
        <button
          onClick={() =>
            setPage("menu")
          }
        >
          Menu
        </button>

        <button
          onClick={() =>
            setPage("reservations")
          }
        >
          Reservations
        </button>

        <button
          onClick={() =>
            setPage("reviews")
          }
        >
          Reviews
        </button>

        <button
          onClick={() =>
            setPage("orders")
          }
        >
          Orders
        </button>

        <button
          onClick={() =>
            setPage("employees")
          }
        >
          Employees
        </button>

        <button
          onClick={() =>
            setPage("meeting")
          }
        >
          Meeting
        </button>
      </div>

      {/* CONTENT */}

      <div className="admin-content">

        {/* MENU */}

        {page === "menu" && (
          <>
            <h2>
              Menu Management
            </h2>

            <div className="stats">

              <div className="stat-box">
                <span>
                  Total Reservations
                </span>

                <strong>
                  {
                    reservations.filter(
                      (r) =>
                        r.status !==
                        "Rejected"
                    ).length
                  }
                </strong>
              </div>

              <div className="stat-box">
                <span>
                  Revenue
                </span>

                <strong>
                  ₹
                  {orders
                    .filter(
                      (o) =>
                        o.status ===
                        "Accepted"
                    )
                    .reduce(
                      (sum, o) =>
                        sum +
                        Number(
                          o.total || 0
                        ),
                      0
                    )}
                </strong>
              </div>

            </div>

            {Object.entries(
              menu
            ).map(
              ([
                category,
                items
              ]) => (
                <div
                  key={category}
                >
                  <h3>
                    {category}
                  </h3>

                  <button
                    onClick={() =>
                      addItem(
                        category
                      )
                    }
                  >
                    + Add
                  </button>

                  {items.map(
                    (item, index) => (
                      <div
                        key={index}
                        className="menu-row"
                      >
                        <span>
                          {item.name}
                        </span>

                        <span>
                          ₹{item.price}
                        </span>

                        <span>
                          Stock:{" "}
                          {item.stock}
                        </span>

                        <button
                          onClick={() =>
                            editItem(
                              category,
                              index
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            deleteItem(
                              category,
                              index
                            )
                          }
                        >
                          Delete
                        </button>
                      </div>
                    )
                  )}
                </div>
              )
            )}
          </>
        )}

        {/* MEETING */}

        {page === "meeting" && (
          <>
            <h2>
              Meeting Management
            </h2>

            {meeting ? (
              <div className="admin-meeting-card">

                <div className="admin-meeting-header">
                  Scheduled Meeting

                  <span className="status-badge">
                    Active
                  </span>
                </div>

                <div className="admin-meeting-body">

                  <div className="meeting-item">
                    <span>Date</span>

                    <strong>
                      {meeting.date}
                    </strong>
                  </div>

                  <div className="meeting-item">
                    <span>Time</span>

                    <strong>
                      {meeting.time}
                    </strong>
                  </div>

                </div>

                <div className="meeting-actions">
                  <button
                    className="cancel-btn"
                    onClick={() =>
                      setMeeting(null)
                    }
                  >
                    Cancel
                  </button>
                </div>

              </div>
            ) : (
              <p
                style={{
                  color: "gray"
                }}
              >
                No meeting scheduled
              </p>
            )}

            <h3
              style={{
                marginTop: "25px"
              }}
            >
              Schedule New Meeting
            </h3>

            <div className="meeting-form">

              <input
                type="date"
                value={
                  meetingForm.date
                }
                onChange={(e) =>
                  setMeetingForm({
                    ...meetingForm,
                    date:
                      e.target.value
                  })
                }
              />

              <input
                type="time"
                value={
                  meetingForm.time
                }
                onChange={(e) =>
                  setMeetingForm({
                    ...meetingForm,
                    time:
                      e.target.value
                  })
                }
              />

              <button
                className="schedule-btn"
                onClick={() => {
                  if (
                    !meetingForm.date ||
                    !meetingForm.time
                  ) {
                    alert(
                      "Fill all fields"
                    );
                    return;
                  }

                  setMeeting({
                    date:
                      meetingForm.date,
                    time:
                      meetingForm.time
                  });

                  setMeetingForm({
                    date: "",
                    time: ""
                  });

                  alert(
                    "Meeting scheduled successfully!"
                  );
                }}
              >
                Schedule
              </button>

            </div>
          </>
        )}

        {/* RESERVATIONS */}

        {page ===
          "reservations" && (
          <>
            <h2>
              Reservations
            </h2>

            {reservations.length ===
            0 ? (
              <p>
                No reservations
              </p>
            ) : (
              reservations.map(
                (r) => (
                  <div
                    key={r.id}
                    className="reservation-card"
                  >
                    <div className="reservation-info">

                      <div>
                        <strong>
                          User:
                        </strong>{" "}
                        {r.user}
                      </div>

                      <div>
                        <strong>
                          Date:
                        </strong>{" "}
                        {r.date}
                      </div>

                      <div>
                        <strong>
                          Time:
                        </strong>{" "}
                        {r.time ||
                          "-"}
                      </div>

                      <div>
                        <strong>
                          Status:
                        </strong>{" "}

                        <span
                          className={`status ${
                            (
                              r.status ||
                              "Pending"
                            ).toLowerCase()
                          }`}
                        >
                          {r.status ||
                            "Pending"}
                        </span>
                      </div>

                    </div>

                    {r.status ===
                      "Pending" && (
                      <div className="reservation-actions">

                        <button
                          className="approve-btn"
                          onClick={() =>
                            updateStatus(
                              r.id,
                              "Approved"
                            )
                          }
                        >
                          Approve
                        </button>

                        <button
                          className="reject-btn"
                          onClick={() =>
                            updateStatus(
                              r.id,
                              "Rejected"
                            )
                          }
                        >
                          Reject
                        </button>

                      </div>
                    )}
                  </div>
                )
              )
            )}
          </>
        )}

        {/* ORDERS */}

        {page === "orders" && (
          <>
            <h2>
              All Orders
            </h2>

            {orders.length ===
            0 ? (
              <p>
                No orders yet
              </p>
            ) : (
              orders.map(
                (o, i) => (
                  <div
                    key={i}
                    className="order-card"
                  >
                    <strong>
                      {o.user}
                    </strong>

                    <div>
                      {o.date}
                    </div>

                    {o.items.map(
                      (
                        item,
                        index
                      ) => (
                        <div
                          key={index}
                        >
                          {item.name} ×{" "}
                          {item.qty}
                        </div>
                      )
                    )}

                    <strong>
                      ₹{o.total}
                    </strong>

                    <div
                      style={{
                        marginTop:
                          "8px"
                      }}
                    >
                      Status:

                      <span
                        style={{
                          marginLeft:
                            "10px",
                          padding:
                            "4px 10px",
                          borderRadius:
                            "10px",
                          color:
                            "white",
                          background:
                            o.status ===
                            "Accepted"
                              ? "green"
                              : o.status ===
                                "Rejected"
                              ? "red"
                              : "orange"
                        }}
                      >
                        {o.status ||
                          "Pending"}
                      </span>
                    </div>
                  </div>
                )
              )
            )}
          </>
        )}

        {/* EMPLOYEES */}

        {page ===
          "employees" && (
          <>
            <h2>
              Employee Management
            </h2>

            <input
              type="text"
              placeholder="Search employee by name"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              className="search-input"
            />

            <button
              onClick={() =>
                setShowForm(
                  !showForm
                )
              }
            >
              {showForm
                ? "Close"
                : "Add Employee"}
            </button>

            {showForm && (
              <div className="form-card">

                <input
                  placeholder="Name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name:
                        e.target.value
                    })
                  }
                />

                <input
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email:
                        e.target.value
                    })
                  }
                />

                <input
                  type="password"
                  placeholder="Password"
                  value={
                    form.password
                  }
                  onChange={(e) =>
                    setForm({
                      ...form,
                      password:
                        e.target.value
                    })
                  }
                />

                <input
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone:
                        e.target.value
                    })
                  }
                />

                <input
                  placeholder="Address"
                  value={
                    form.address
                  }
                  onChange={(e) =>
                    setForm({
                      ...form,
                      address:
                        e.target.value
                    })
                  }
                />

                <input
                  placeholder="Salary"
                  value={
                    form.salary
                  }
                  onChange={(e) =>
                    setForm({
                      ...form,
                      salary:
                        e.target.value
                    })
                  }
                />

                <button
                  onClick={
                    createEmployee
                  }
                >
                  Create
                </button>
              </div>
            )}

            {users
              .filter(
                (u) =>
                  u.role ===
                    "employee" &&
                  (u.name || "")
                    .toLowerCase()
                    .includes(
                      search.toLowerCase()
                    )
              )
              .map(
                (emp, i) => (
                  <div
                    key={i}
                    className="employee-box"
                  >
                    <h3>
                      {emp.name ||
                        emp.email}
                    </h3>

                    <p>
                      Email:{" "}
                      {emp.email}
                    </p>

                    <p>
                      Salary: ₹
                      {emp.salary ||
                        0}
                    </p>

                    <button
                      onClick={() => {
                        const salary =
                          prompt(
                            "Enter salary"
                          );

                        if (
                          !salary ||
                          isNaN(
                            salary
                          )
                        ) {
                          return;
                        }

                        setUsers(
                          users.map(
                            (u) =>
                              u.email ===
                              emp.email
                                ? {
                                    ...u,
                                    salary:
                                      Number(
                                        salary
                                      )
                                  }
                                : u
                          )
                        );
                      }}
                    >
                      Set Salary
                    </button>

                    <button
                      onClick={async () => {
                        alert(
                          "Employee removal from backend requires a delete-user API."
                        );
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )
              )}
          </>
        )}

        {/* REVIEWS */}

        {page === "reviews" && (
          <>
            <h2>
              Reviews
            </h2>

            {reviews.length ===
            0 ? (
              <p>
                No reviews yet
              </p>
            ) : (
              reviews.map(
                (r, i) => (
                  <div
                    key={i}
                    className="review-card"
                  >
                    <div className="review-header">
                      <span className="review-user">
                        {r.user}
                      </span>

                      <span className="review-rating">
                        {"⭐".repeat(
                          Number(
                            r.rating
                          )
                        )}
                      </span>
                    </div>

                    <p className="review-text">
                      {r.text}
                    </p>

                    <div className="review-date">
                      {r.date}
                    </div>
                  </div>
                )
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   EMPLOYEE
========================================================= */

function Employee({
  menu,
  setMenu,
  orders,
  user,
  setOrders,
  meeting
}) {
  useEffect(() => {
    fetch(
      "http://localhost:5000/api/orders"
    )
      .then((res) => res.json())
      .then((data) =>
        setOrders(data)
      )
      .catch((err) =>
        console.error(err)
      );
  }, [setOrders]);

  const [page, setPage] =
    useState("restock");

  const [tab, setTab] =
    useState("breakfast");

  const updateOrderStatus =
    async (id, status) => {
      const order = orders.find(
        (o) => o.id === id
      );

      if (
        status === "Rejected" &&
        order &&
        order.status !== "Rejected"
      ) {
        const updatedMenu = {
          ...menu
        };

        Object.keys(
          updatedMenu
        ).forEach((category) => {
          updatedMenu[category] =
            updatedMenu[
              category
            ].map((menuItem) => {
              const orderItem =
                order.items.find(
                  (item) =>
                    item.name ===
                    menuItem.name
                );

              if (
                orderItem
              ) {
                return {
                  ...menuItem,
                  stock:
                    menuItem.stock +
                    orderItem.qty
                };
              }

              return menuItem;
            });
        });

        setMenu(updatedMenu);
      }

      try {
        await fetch(
          `http://localhost:5000/api/orders/${id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              status,
              refunded:
                status ===
                "Rejected"
            })
          }
        );

        const res =
          await fetch(
            "http://localhost:5000/api/orders"
          );

        const data =
          await res.json();

        setOrders(data);
      } catch (err) {
        console.error(err);

        alert(
          "Cannot connect to backend."
        );
      }
    };

  const updateStock = (
    category,
    index,
    change
  ) => {
    const updated = {
      ...menu
    };

    updated[category] = [
      ...updated[category]
    ];

    const item =
      updated[category][index];

    if (
      item.stock + change <
      0
    ) {
      alert(
        "Stock cannot go below 0"
      );
      return;
    }

    updated[category][
      index
    ] = {
      ...item,
      stock:
        item.stock + change
    };

    setMenu(updated);
  };

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}

      <div className="sidebar">
        <h2>Employee</h2>

        <button
          onClick={() =>
            setPage("restock")
          }
        >
          📦 Stock
        </button>

        <button
          onClick={() =>
            setPage("inventory")
          }
        >
          📋 Inventory
        </button>

        <button
          onClick={() =>
            setPage("orders")
          }
        >
          🧾 Orders
        </button>

        <button
          onClick={() =>
            setPage("meeting")
          }
        >
          Meetings
        </button>

        <button
          onClick={() =>
            setPage("profile")
          }
        >
          👤 Profile
        </button>
      </div>

      {/* CONTENT */}

      <div className="admin-content">

        {/* MEETING */}

        {page === "meeting" && (
          <>
            <h2>
              Meetings
            </h2>

            {!meeting ? (
              <p>
                No meeting scheduled
              </p>
            ) : (
              <div>
                {meeting.date} -{" "}
                {meeting.time}
              </div>
            )}
          </>
        )}

        {/* STOCK */}

        {page === "restock" && (
          <>
            <h2>
              Manage Stock
            </h2>

            <div className="tab-bar">
              {Object.keys(
                menu
              ).map(
                (category) => (
                  <button
                    key={
                      category
                    }
                    onClick={() =>
                      setTab(
                        category
                      )
                    }
                    className={
                      tab ===
                      category
                        ? "tab active"
                        : "tab"
                    }
                  >
                    {category}
                  </button>
                )
              )}
            </div>

            <div className="menu-list">
              {menu[
                tab
              ].map(
                (
                  item,
                  index
                ) => (
                  <div
                    key={index}
                    className="menu-row"
                  >
                    <span className="item-text">
                      {item.name} ₹
                      {item.price}
                    </span>

                    <div className="stock-controls">

                      <button
                        className="stock-btn minus-btn"
                        onClick={() =>
                          updateStock(
                            tab,
                            index,
                            -1
                          )
                        }
                        disabled={
                          item.stock ===
                          0
                        }
                      >
                        −
                      </button>

                      <span className="stock-count">
                        {item.stock}
                      </span>

                      <button
                        className="stock-btn plus-btn"
                        onClick={() =>
                          updateStock(
                            tab,
                            index,
                            1
                          )
                        }
                      >
                        +
                      </button>

                    </div>
                  </div>
                )
              )}
            </div>
          </>
        )}

        {/* ORDERS */}

        {page === "orders" && (
          <div className="orders-container">

            <h2 className="orders-title">
              Customer Orders
            </h2>

            {orders.map(
              (o) => (
                <div
                  key={o.id}
                  className="order-card"
                >
                  <div className="order-header">

                    <strong>
                      {o.user}
                    </strong>

                    <span
                      className={`status ${
                        (
                          o.status ||
                          "Pending"
                        ).toLowerCase()
                      }`}
                    >
                      {o.status ||
                        "Pending"}
                    </span>

                  </div>

                  <div className="order-items">
                    {o.items.map(
                      (
                        item,
                        index
                      ) => (
                        <div
                          key={
                            index
                          }
                          className="order-item"
                        >
                          {item.name}

                          <span>
                            ×{" "}
                            {
                              item.qty
                            }
                          </span>
                        </div>
                      )
                    )}
                  </div>

                  {o.status ===
                    "Pending" && (
                    <div className="order-actions">

                      <button
                        className="accept"
                        onClick={() =>
                          updateOrderStatus(
                            o.id,
                            "Accepted"
                          )
                        }
                      >
                        Accept
                      </button>

                      <button
                        className="reject"
                        onClick={() =>
                          updateOrderStatus(
                            o.id,
                            "Rejected"
                          )
                        }
                      >
                        Reject
                      </button>

                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}

        {/* INVENTORY */}

        {page ===
          "inventory" && (
          <>
            <h2>
              Inventory
            </h2>

            <div className="tab-bar">
              {Object.keys(
                menu
              ).map(
                (category) => (
                  <button
                    key={
                      category
                    }
                    onClick={() =>
                      setTab(
                        category
                      )
                    }
                    className={
                      tab ===
                      category
                        ? "tab active"
                        : "tab"
                    }
                  >
                    {category}
                  </button>
                )
              )}
            </div>

            <div className="menu-list">
              {menu[
                tab
              ].map(
                (
                  item,
                  index
                ) => (
                  <div
                    key={index}
                    className="menu-row"
                  >
                    <span className="item-text">
                      {item.name}
                    </span>

                    <span
                      className={`stock-status ${
                        item.stock ===
                        0
                          ? "out"
                          : item.stock <=
                            3
                          ? "low"
                          : "good"
                      }`}
                    >
                      {item.stock ===
                      0
                        ? "Out"
                        : `Stock: ${item.stock}`}
                    </span>
                  </div>
                )
              )}
            </div>
          </>
        )}

        {/* PROFILE */}

        {page === "profile" && (
          <>
            <h2>
              Employee Profile
            </h2>

            <div
              style={{
                background:
                  "#fff",
                padding:
                  "20px",
                borderRadius:
                  "12px",
                maxWidth:
                  "400px",
                boxShadow:
                  "0 3px 10px rgba(0,0,0,0.1)"
              }}
            >
              <div
                style={{
                  marginBottom:
                    "10px"
                }}
              >
                <strong>
                  Name:
                </strong>{" "}
                {user.name ||
                  "Not provided"}
              </div>

              <div
                style={{
                  marginBottom:
                    "10px"
                }}
              >
                <strong>
                  Email:
                </strong>{" "}
                {user.email}
              </div>

              <div
                style={{
                  marginBottom:
                    "10px"
                }}
              >
                <strong>
                  Phone:
                </strong>{" "}
                {user.phone ||
                  "Not provided"}
              </div>

              <div
                style={{
                  marginBottom:
                    "10px"
                }}
              >
                <strong>
                  Address:
                </strong>{" "}
                {user.address ||
                  "Not provided"}
              </div>

              <div
                style={{
                  marginBottom:
                    "10px"
                }}
              >
                <strong>
                  Salary:
                </strong>{" "}
                ₹
                {user.salary ||
                  0}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   REACT ROOT
========================================================= */

createRoot(
  document.getElementById("root")
).render(
  <App />
);