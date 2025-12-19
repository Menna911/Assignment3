const express = require("express");
const fs = require("fs");

const app = express();
const port = 3000;

app.use(express.json());

function readUsers() {
  const data = fs.readFileSync("users.json", "utf-8");
  return JSON.parse(data);
}

function writeUsers(users) {
  fs.writeFileSync("users.json", JSON.stringify(users, null, 2));
}

app.post("/", (req, res) => {
  const { name, age, email } = req.body;
  const users = readUsers();

  if (users[email]) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const newUser = {
    id: Date.now(),
    name,
    age,
    email
  };

  users[email] = newUser;
  writeUsers(users);

  res.status(201).json({
    message: "User added successfully",
    user: newUser
  });
});
app.get("/", (req, res) => {
  const users = readUsers();
  res.status(200).json(users);
});
app.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const { age } = req.body;
  const users = readUsers();
  let found = false;

  for (let email in users) {
    if (users[email].id === id) {
      users[email].age = age;
      found = true;
      break;
    }
  }
  if (!found) {
    return res.status(404).json({ message: "User not found" });
  }

  writeUsers(users);
  res.status(200).json({ message: "Age updated successfully" });
});
app.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const users = readUsers();
  let found = false;

  for (let email in users) {
    if (users[email].id === id) {
      delete users[email];
      found = true;
      break;
    }
  }

  if (!found) { return res.status(404).json({ message: "User not found" });
  }

  writeUsers(users);
  res.status(200).json({ message: "User deleted successfully" });
});
app.get("/filter", (req, res) => {
  const users = readUsers();
  const { age } = req.query; 

  const filteredUsers = Object.values(users).filter(u => {
    if (age) return u.age === Number(age);
    return true;
  });

  res.status(200).json(filteredUsers);
});
app.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const users = readUsers();

  const user = Object.values(users).find(u => u.id === id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json(user);
});
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});