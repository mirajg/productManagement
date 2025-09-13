
import dotenv from 'dotenv';
dotenv.config();

import userSchema from './models/userSchema.js'
import connectDB from './config/dbConnect.js';
import stock from './models/stockSchema.js'
import jwt, { decode } from 'jsonwebtoken';
import express from 'express';
import BillSchema from './models/createBill.js'
import bcrypt from 'bcrypt'
import cors from 'cors';  // to alloww from different path to connect. But who have authorised.  
import cookieParser from 'cookie-parser';

const app = express();
const PORT = 5000;

app.use(cookieParser());

app.use(cors({
    origin: process.env.frontendPath,
    credentials: true
}));

app.use(express.json());                                   // use to get frontend data into backend without any error, 
app.use(express.urlencoded({ extended: true }));

connectDB();

app.get("/api/check-admin", async (req, res) => {
    try {
        const token = req.cookies.token;
        if (!token) return res.status(401).json({ isAdmin: false });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userSchema.findOne({ email: decoded.email });

        if (user && user.role === "admin") {
            return res.json({ isAdmin: true });
        } else {
            return res.json({ isAdmin: false });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ isAdmin: false });
    }
});


app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const existingUser = await userSchema.findOne({ email });
        if (!existingUser) {
            return res.status(401).json({ error: 'invalid email  or password' });
        }

        if (existingUser.role !== "admin") {
            return res.status(403).json({ error: "Allowed only for admin users & Staff" });
        }

        const isMatch = await bcrypt.compare(password, existingUser.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'invalid  email or password' });
        }

        // Generate JWT token to store in users cookies of browser. Stateless Authentication. 
        const token = jwt.sign(
            {
                email: existingUser.email,
                role: existingUser.role,
                name: existingUser.name,
            },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );


        // Set cookie with token
        res.cookie('token', token, {
            httpOnly: true,             // Prevents from client side JS access
            secure: process.env.NODE_ENV === 'production', // Only HTTPS one,  in production
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
            path: '/',
        });

        res.status(200).json({
            message: 'Login successful',
            user: existingUser
        });
    } catch (err) {
        console.error(' Login  error detects :', err.message);
        res.status(500).json({ error: 'internal server error detected' });
    }
})

const checkToken = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) return res.status(401).json({ error: 'No token provided' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        console.error(err);
        return res.status(403).json({ error: 'Invalid or expired token' });
    }
};

app.post('/api/createBill', checkToken, async (req, res) => {
    try {
        const { customerName, customerNumber, products, totalAmount } = req.body;

        for (let prod of products) {
            const stockItem = await stock.findById(prod._id);
            if (!stockItem) {
                return res.status(400).json({ error: `Product ${prod.name} not found in stock.` });
            }
            if (stockItem.quantity < prod.quantity) {
                return res.status(400).json({ error: `Not enough stock for ${prod.name}. Available: ${stockItem.quantity}` });
            }
        }

        for (let prod of products) {
            await stock.findByIdAndUpdate(prod._id, {
                $inc: { quantity: -prod.quantity }
            });
        }

        const newBill = new BillSchema({
            customerName,
            customerNum: customerNumber,
            products: products.map(p => ({
                name: p.name,
                price: p.price,
                quantity: p.quantity
            })),
            totalAmount,
        });

        await newBill.save();

        res.status(201).json({ message: 'Bill created successfully!', bill: newBill });

    } catch (err) {
        console.error('Error creating bill:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/allBillHistory', async (req, res) => {
    try {
        const bills = await BillSchema.find().sort({ createdAt: -1 }); // optional: latest first
        res.status(200).json(bills);
    } catch (err) {
        console.error('Error fetching bill history:', err);
        res.status(500).json({ error: 'Failed to fetch bill history' });
    }
});

app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        let personRole = "";

        if (process.env.adminEmail == email && process.env.adminPass == password) {
            personRole = "admin"
        } else {
            return res.status(403).json({ error: "Registration allowed only for admin users & Staff" });
        }

        const existingUser = await userSchema.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'email is already  registered' });
        }

        let hashedPassword = '';
        const salt = await bcrypt.genSalt(10);
        hashedPassword = await bcrypt.hash(password, salt);

        // create new user
        const user = new userSchema({
            name,
            email,
            password: hashedPassword,
            role: personRole
        });

        await user.save();

        const token = jwt.sign(
            {
                email: user.email,
                role: personRole,
                name: name
            },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // only HTTPS in production
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
            path: '/',
        });

        res.status(201).json({ message: 'User registered successfully', user });
    } catch (err) {
        console.error(' Registration error:', err.message);
        res.status(500).json({ error: ' internal server  error has detected' });
    }

})

app.get('/api/userData', async (req, res) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userSchema.findOne({ email: decoded.email }).select('-password'); // exclude password
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }


        res.status(200).json(user);
    } catch (err) {
        console.error('Error fetching user data:', err);
        res.status(500).json({ message: 'Failed to fetch user data' });
    }
});

app.post('/api/storeStock', async (req, res) => {
    try {
        const { name, price, quantity } = req.body;
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userSchema.findOne({ email: decoded.email }).select('-password'); // exclude password
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        let stockStored = await stock.create({
            name, price, quantity
        })

        res.status(200).json(stockStored);
    } catch (err) {
        console.error('Error fetching user data:', err);
        res.status(500).json({ message: 'Failed to fetch user data' });
    }
})

app.get('/api/allStock', async (req, res) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userSchema.findOne({ email: decoded.email }).select('-password'); // exclude password
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        let allStocks = await stock.find();

        res.status(200).json(allStocks);
    } catch (err) {
        console.error('Error:', err);
        res.status(500).json({ message: 'Failed' });
    }
})

app.delete('/api/deleteStock/:id', async (req, res) => {
    try {
        const deleted = await stock.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'Stock not found' });
        res.json({ message: 'Stock deleted successfully', deleted });
    } catch (err) {
        res.status(500).json({ message: 'Error deleting stock' });
    }
});


app.get('/api/logout', (req, res) => {
    res.cookie('token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        expires: new Date(0),
        path: '/',
    })

    res.status(200).json({ message: 'Logged out successfully' })
})



app.listen(5000, () => {
    console.log('Server statrted');
})