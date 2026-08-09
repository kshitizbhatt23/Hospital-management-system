    const express = require("express")
    const router = express.Router()
    const jwt = require('jsonwebtoken')
    const User = require('../models/userModel');
    const verifyToken = require('../middleware');
    const bcrypt = require('bcrypt');

    // SIGNUP - with password hashing and isVerified = true
    router.post('/userSignup', async (req, res) => {
        try {
            // Hash the password
            const hashedPassword = await bcrypt.hash(req.body.password, 10);
            
            const newUser = new User({
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                phoneNo: req.body.phone || req.body.phoneNo,
                mobileNo: req.body.mobileNo,
                department: req.body.department,
                dob: req.body.dob,
                image: req.body.image,
                sex: req.body.sex,
                bloodGroup: req.body.bloodGroup,
                address: req.body.address,
                specialist: req.body.specialist,
                careerTitle: req.body.careerTitle,
                biography: req.body.biography,
                status: req.body.status,
                email: req.body.email,
                password: hashedPassword,
                confirmPassword: hashedPassword,
                termCondition: req.body.termCondition,
                role: req.body.role,
                isVerified: true,
            })
            
            await newUser.save();
            
            // AUTOMATICALLY LOGIN AFTER SIGNUP
            const token = jwt.sign(
                { 
                    email: newUser.email, 
                    userId: newUser._id, 
                    firstName: newUser.firstName, 
                    phoneNo: newUser.phoneNo, 
                    userRole: newUser.role 
                }, 
                'secretKey'
            );
            
            res.json({ 
                message: 'Registration successful! You are now logged in.',
                token: token,
                role: newUser.role,
                user: {
                    id: newUser._id,
                    firstName: newUser.firstName,
                    lastName: newUser.lastName,
                    email: newUser.email,
                    role: newUser.role
                }
            });
        }
        catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Registration failed', error: error.message });
        }
    })

    router.get('/getDoctorsByDepartment/:department', async (req, res) => {
        const department = req.params.department;
        try {
            const doctors = await Doctors.find({ department });
            res.status(200).json(doctors.map(doctor => doctor.name));
        } catch (error) {
            res.status(500).json({ message: 'Error fetching doctors', error });
        }
    });

    router.get('/register', (req, res) => {
        User.find()
            .then(data => res.send(data))
            .catch(err => console.log(err))
    })

    router.get('/getDoctors', async (req, res) => {
    console.log("USER ROUTE CALLED");

        try {
            const doctors = await User.find({ role: 'doctor' });
            res.status(200).json({ doctors: doctors });
        } catch (error) {
            res.status(500).json({ message: 'Error fetching doctors', error });
        }
    });

    /*
    router.get('/getDoctors', async (req, res) => {
        try {
            const doctors = await User.find({ role: 'doctor' });
            res.status(200).json({ doctors: doctors });
        } catch (error) {
            res.status(500).json({ message: 'Error fetching doctors', error });
        }
    });
    */

    router.get('/getReception', async (req, res) => {
        try {
            const reception = await User.find({ role: 'reception', isVerified: true });
            res.status(200).json(reception);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching reception', error });
        }
    });

    router.get('/getLabtecs', async (req, res) => {
        try {
            const labtecs = await User.find({ role: 'labtec' });
            res.status(200).json({ labtecs: labtecs });
        } catch (error) {
            res.status(500).json({ message: 'Error fetching lab technicians', error });
        }
    });

    // LOGIN
    router.post('/signin', async (req, res) => {
        try {
            const { email, password } = req.body;
            const userData = await User.findOne({ email });
            
            if (!userData) {
                return res.json({ message: 'Username not found' });
            }
            
                // Check verification - handles both 'isVerified' and 'isVerfied' (misspelled)
        const isVerified = userData.isVerified !== undefined ? userData.isVerified : userData.isVerfied;
        if (isVerified != true) {
            return res.json({ message: 'User is not verified. Please verify before login!' });
        }
            
            const userPasswordMatch = await bcrypt.compare(password, userData.password);
            if (!userPasswordMatch) {
                return res.json({ message: 'Password is incorrect' });
            }
            
            const userRole = userData.role;
            const token = jwt.sign(
                { 
                    email: userData.email, 
                    userId: userData._id, 
                    firstName: userData.firstName, 
                    phoneNo: userData.phoneNo, 
                    userRole: userData.role 
                }, 
                'secretKey'
            );

            res.json({ message: 'Login Successful', role: userRole, token: token });
        }
        catch (error) {
            res.json({ message: 'Something went wrong', error: error.message });
        }
    })

    router.get('/getusersdatabyEmail', verifyToken, async (req, res) => {
        try {
            const { email } = req.user;
            const userdata = await User.findOne({ email });
            if (userdata) {
                return res.json({ data: userdata });
            } else {
                res.status(404).json({ message: "data not found" });
            }
        } catch (error) {
            res.status(500).json({ messgae: 'something is error', error });
        }
    })

    router.put('/updateuser/:id', verifyToken, async (req, res) => {
        try {
            const { firstName, lastName, phoneNo } = req.body;
            const user = await User.findByIdAndUpdate(req.params.id, { firstName, lastName, phoneNo }, { new: true });
            if (!user) {
                return res.status(404).send({ message: "User not found" });
            }
            res.send({ message: "User updated successfully", user });
        } catch (error) {
            res.status(500).send(error);
        }
    });

    router.put('/changepassword/:id', verifyToken, async (req, res) => {
        try {
            const { oldpassword, password, confirmPassword } = req.body;
            const user = await User.findById(req.params.id);
            
            if (!user) {
                return res.status(404).send("User not found");
            }
            
            const isMatch = await bcrypt.compare(oldpassword, user.password);
            if (!isMatch) {
                return res.status(404).send("Old Password doesn't match");
            }
            
            if (password !== confirmPassword) {
                return res.status(404).send("New Password doesn't match");
            }
            
            const hashedPassword = await bcrypt.hash(password, 10);
            user.password = hashedPassword;
            user.confirmPassword = hashedPassword;
            await user.save();
            
            res.send({ message: "Password updated successfully" });
        } catch (error) {
            res.status(500).send(error.message);
        }
    });

    router.get('/profile', verifyToken, async (req, res) => {
        try {
            const user = await User.findById(req.user.userId);
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }
            res.status(200).json(user);
        } catch (error) {
            res.status(500).json({ message: 'Internal Server Error', error });
        }
    });

    module.exports = router;
