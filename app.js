const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const { engine } = require('express-handlebars');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.engine('hbs', engine({
    defaultLayout: 'main',
    extname: '.hbs'
}));

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser(process.env.SECRET));

app.use(session({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Predefined users
const users = {
    admin: {
        username: 'admin',
        password: 'password123',
        fullName: 'System Administrator',
        email: 'admin@university.edu',
        bio: 'Managing the campus network infrastructure.',
  },
    rithyvong: {
        username: 'rithyvong',
        password: 'inf653homework8',
        fullName: 'Thay Rothrithyvong',
        email: 'thayrothrithyvong@gmail.com',
        bio: 'Final year IT Management / Computer Science student interested in digital technology and web development.',
        image: '/me.JPEG'
  }
};

// Theme middleware
app.use((req, res, next) => {
    const theme = req.signedCookies.theme || 'light';
    res.locals.theme = theme;
    res.locals.user = req.session.user || null;
    next();
});

// Authentication middleware
function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
}

// Routes
app.get('/', (req, res) => {
    if (req.session.user) {
        return res.redirect('/profile');
    }
    res.redirect('/login');
});

app.get('/login', (req, res) => {
    if (req.session.user) {
        return res.redirect('/profile');
    }

    res.render('login', {
        title: 'Login',
        error: req.query.error || null
    });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users[username];

    if (user && user.password === password) {
        req.session.user = {
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        bio: user.bio,
        image: user.image
        };

        return res.redirect('/profile');
    }

    res.redirect('/login?error=Invalid username or password');
});

app.get('/profile', requireAuth, (req, res) => {
    res.render('profile', {
        title: 'Profile',
        user: req.session.user
    });
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});

app.get('/toggle-theme', (req, res) => {
    const currentTheme = req.signedCookies.theme || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    res.cookie('theme', newTheme, {
        signed: true,
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    });

    if (req.session.user) {
        return res.redirect('/profile');
    }

    res.redirect('/login');
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
