const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

// Always use data.json inside the backend folder
const DATA_FILE = path.join(__dirname, "data.json");

// Middleware
app.use(cors());
app.use(express.json());

// ======================================================
// READ DATA
// ======================================================

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const defaultData = {
        users: [],
        orders: [],
        reservations: []
      };

      fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(defaultData, null, 2)
      );

      return defaultData;
    }

    const fileData = fs.readFileSync(DATA_FILE, "utf8");

    if (!fileData.trim()) {
      return {
        users: [],
        orders: [],
        reservations: []
      };
    }

    const data = JSON.parse(fileData);

    // Make sure all arrays exist
    if (!Array.isArray(data.users)) {
      data.users = [];
    }

    if (!Array.isArray(data.orders)) {
      data.orders = [];
    }

    if (!Array.isArray(data.reservations)) {
      data.reservations = [];
    }

    return data;

  } catch (error) {
    console.error("Error reading data.json:", error);

    return {
      users: [],
      orders: [],
      reservations: []
    };
  }
}

// ======================================================
// WRITE DATA
// ======================================================

function writeData(data) {
  try {
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(data, null, 2)
    );

    return true;
  } catch (error) {
    console.error("Error writing data.json:", error);
    return false;
  }
}

// ======================================================
// INITIALIZE DATA
// ======================================================

function initializeData() {
  const data = readData();

  if (!Array.isArray(data.users)) {
    data.users = [];
  }

  if (!Array.isArray(data.orders)) {
    data.orders = [];
  }

  if (!Array.isArray(data.reservations)) {
    data.reservations = [];
  }

  writeData(data);
}

initializeData();

// ======================================================
// DEFAULT ADMIN
// ======================================================

function initAdmin() {
  const data = readData();

  const adminExists = data.users.find(
    (user) => user.role === "admin"
  );

  if (!adminExists) {
    data.users.push({
      name: "Admin",
      email: "admin@gmail.com",
      password: "Admin123",
      role: "admin"
    });

    writeData(data);

    console.log("Default admin created");
  }
}

initAdmin();

// ======================================================
// TEST ROUTE
// ======================================================

app.get("/", (req, res) => {
  res.send("Backend running");
});

// ======================================================
// USERS
// ======================================================

// REGISTER
app.post("/api/register", (req, res) => {
  try {
    const data = readData();

    const {
      name,
      email,
      password,
      phone,
      address,
      securityAnswer,
      role,
      salary
    } = req.body;

    // Check required fields
    if (!name || !email || !password) {
      return res.status(400).send(
        "Name, email and password are required"
      );
    }

    // Check if email already exists
    const exists = data.users.find(
      (user) =>
        user.email.toLowerCase() ===
        email.toLowerCase()
    );

    if (exists) {
      return res.status(400).send(
        "User already exists"
      );
    }

    // Create new user
    const newUser = {
      name: name,
      email: email,
      password: password,
      phone: phone || "",
      address: address || "",
      securityAnswer: securityAnswer || "",
      role: role || "user"
    };

    if (salary !== undefined) {
      newUser.salary = Number(salary);
    }

    data.users.push(newUser);

    writeData(data);

    res.send("Registered successfully");

  } catch (error) {
    console.error("Register error:", error);

    res.status(500).send(
      "Server error during registration"
    );
  }
});

// LOGIN
app.post("/api/login", (req, res) => {
  try {
    const data = readData();

    const {
      email,
      password
    } = req.body;

    if (!email || !password) {
      return res.status(400).send(
        "Email and password are required"
      );
    }

    const user = data.users.find(
      (user) =>
        user.email.toLowerCase() ===
        email.toLowerCase()
    );

    if (!user) {
      return res.status(400).send(
        "User not found"
      );
    }

    if (user.password !== password) {
      return res.status(400).send(
        "Wrong password"
      );
    }

    res.json(user);

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).send(
      "Server error during login"
    );
  }
});

// GET ALL USERS
app.get("/api/users", (req, res) => {
  try {
    const data = readData();

    res.json(data.users);

  } catch (error) {
    console.error("Get users error:", error);

    res.status(500).send(
      "Unable to get users"
    );
  }
});

// RESET PASSWORD
app.put("/api/reset-password", (req, res) => {
  try {
    const {
      email,
      newPassword
    } = req.body;

    if (!email || !newPassword) {
      return res.status(400).send(
        "Missing fields"
      );
    }

    const data = readData();

    const user = data.users.find(
      (user) =>
        user.email.toLowerCase() ===
        email.toLowerCase()
    );

    if (!user) {
      return res.status(404).send(
        "User not found"
      );
    }

    user.password = newPassword;

    writeData(data);

    res.send(
      "Password updated successfully"
    );

  } catch (error) {
    console.error(
      "Reset password error:",
      error
    );

    res.status(500).send(
      "Server error while resetting password"
    );
  }
});

// ======================================================
// ORDERS
// ======================================================

// CREATE ORDER
app.post("/api/orders", (req, res) => {
  try {
    const data = readData();

    const newOrder = {
      id: Date.now(),
      ...req.body
    };

    data.orders.push(newOrder);

    writeData(data);

    res.json(newOrder);

  } catch (error) {
    console.error(
      "Create order error:",
      error
    );

    res.status(500).send(
      "Unable to create order"
    );
  }
});

// GET ORDERS
app.get("/api/orders", (req, res) => {
  try {
    const data = readData();

    res.json(data.orders);

  } catch (error) {
    console.error(
      "Get orders error:",
      error
    );

    res.status(500).send(
      "Unable to get orders"
    );
  }
});

// UPDATE ORDER
app.put("/api/orders/:id", (req, res) => {
  try {
    const data = readData();

    const id = req.params.id;

    const orderIndex =
      data.orders.findIndex(
        (order) => order.id == id
      );

    if (orderIndex === -1) {
      return res.status(404).send(
        "Order not found"
      );
    }

    data.orders[orderIndex] = {
      ...data.orders[orderIndex],
      ...req.body
    };

    writeData(data);

    res.send(
      "Order updated successfully"
    );

  } catch (error) {
    console.error(
      "Update order error:",
      error
    );

    res.status(500).send(
      "Unable to update order"
    );
  }
});

// ======================================================
// RESERVATIONS
// ======================================================

// CREATE RESERVATION
app.post("/api/reservations", (req, res) => {
  try {
    const data = readData();

    const newReservation = {
      id: Date.now(),
      status: "Pending",
      ...req.body
    };

    data.reservations.push(
      newReservation
    );

    writeData(data);

    res.json(newReservation);

  } catch (error) {
    console.error(
      "Create reservation error:",
      error
    );

    res.status(500).send(
      "Unable to create reservation"
    );
  }
});

// GET RESERVATIONS
app.get("/api/reservations", (req, res) => {
  try {
    const data = readData();

    res.json(data.reservations);

  } catch (error) {
    console.error(
      "Get reservations error:",
      error
    );

    res.status(500).send(
      "Unable to get reservations"
    );
  }
});

// UPDATE RESERVATION
app.put(
  "/api/reservations/:id",
  (req, res) => {
    try {
      const data = readData();

      const id = req.params.id;

      const reservationIndex =
        data.reservations.findIndex(
          (reservation) =>
            reservation.id == id
        );

      if (reservationIndex === -1) {
        return res.status(404).send(
          "Reservation not found"
        );
      }

      data.reservations[
        reservationIndex
      ] = {
        ...data.reservations[
          reservationIndex
        ],
        ...req.body
      };

      writeData(data);

      res.send(
        "Reservation updated successfully"
      );

    } catch (error) {
      console.error(
        "Update reservation error:",
        error
      );

      res.status(500).send(
        "Unable to update reservation"
      );
    }
  }
);

// ======================================================
// START SERVER
// ======================================================

app.listen(PORT, () => {
  console.log(
    `Backend server running at http://localhost:${PORT}`
  );
});