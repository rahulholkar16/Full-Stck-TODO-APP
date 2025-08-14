import express from "express";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from 'url';
import cookieParser from "cookie-parser";
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const JWT_SECRET = "hgasu3e7y7rfjbcaw4y@^@&*hu84";
const app = express();

const users = [];
const todos = [];

app.use(express.json());
app.use(cookieParser());
app.use('/signupPage', express.static(path.join(__dirname, 'public', 'signupPage')));
app.use('/todoPage', express.static(path.join(__dirname, 'public', 'todoPage')));

// ------------------- AUTH MIDDLEWARE -------------------
function auth(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).send({ msg: "No token provided" });
    }

    try {
        const verifyUser = jwt.verify(token, JWT_SECRET);
        req.userEmail = verifyUser.email;
        next();
    } catch (err) {
        return res.status(401).send({ msg: "Invalid or expired token" });
    }
}

// ------------------- SIGNUP -------------------
app.post('/sign-up', (req, res) => {
    const { email, password } = req.body;
    const isAlready = users.find((user) => user.email === email);

    if (isAlready) {
        return res.status(400).send({ msg: "User already exists!" });
    }

    users.push({ email, password });
    res.status(200).send({ msg: "User added successfully!" });
});

// ------------------- LOGIN -------------------
app.post('/sign-in', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(user => user.email === email && user.password === password);
    if (!user) {
        return res.status(401).send({ msg: "Invalid email or password" });
    }

    const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '1h' });
    res.cookie("token", token, {
        httpOnly: true,
        maxAge: 60 * 60 * 1000, // 1 hour
    });
    res.status(200).send({ msg: "Login successful" });
});

// ------------------- HOME PAGE -------------------
app.get('/', (req, res) => {
    const token = req.cookies.token;
    if (token) {
        try {
            jwt.verify(token, JWT_SECRET);
            return res.sendFile(path.join(__dirname, 'public', 'todoPage', 'todo.html'));
        } catch {
            // invalid token → fall through
        }
    }
    res.sendFile(path.join(__dirname, 'public', 'signupPage', 'Sign.html'));
});

// ------------------- TODOS -------------------

const addTodo = (title) => {
    let id = new Date().toString();
    todos.push({ title, id });
};

const editTodo = (id, newTitle) => {
    let todo = todos.find(todo => todo.id == id);
    if (todo) {
        todo.title = newTitle;
        return true;
    } else {
        return false;
    }
};

const deleteTodo = (id) => {
    const idx = todos.findIndex((t) => t.id === id);
    if (idx !== -1) todos.splice(idx, 1);
};

// Protect only these routes
app.post('/add', auth, (req, res) => {
    const {title} = req.body;
    if (title === "") {
        return res.send({ msg: "Empty todo!" });
    }
    addTodo(title);
    res.status(200).json(todos);
});

app.put('/edit/:id', auth, (req, res) => {
    let id = req.params.id;
    const { newTitle } = req.body;
    if (editTodo(id, newTitle)) {
        res.status(200).json(todos);
    } else {
        res.status(401).send({ msg: "Todo not present." });
    }
});

app.delete('/delete/:id', auth, (req, res) => {
    const id = req.params.id;
    deleteTodo(id);
    res.status(200).json(todos);
});

// ------------------- SERVER -------------------
app.listen(process.env.PORT, () => {
    console.log("Server start at:", process.env.PORT);
});
