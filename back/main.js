import express from "express";
import cors from "cors";
import { DataTypes, Sequelize } from "sequelize";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const API_PORT = process.env.API_PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

const sequelize = new Sequelize("app-database", "root", "root", {
    dialect: "mysql",
    host: "bdd"
});
const User = sequelize.define("User", {
    name: DataTypes.TEXT,
    password: {
        type: DataTypes.TEXT,
        set(val) {
            this.setDataValue(bcrypt.hashSync(val, 10));
        }
    }
});

function isLoggedIn(req, res, next) {
    try {
        const token = req.headers.authorization.split(" ")[0];
        if (jwt.verify(token, JWT_SECRET)) {
            next();
        } else {
            throw new Error("JWT VERIFY Failed");
        }

    } catch (error) {
        console.log(error);
        res.status(403).json("Wrong jwt token");
    }
}

/**
 * 
 * @param {string} username 
 * @param {string} password 
 * @returns {User} user loggedIn
 */
User.prototype.checkLogins = async function (username, password) {
    try {
        const user = await User.findOne({
            where: {
                username
            }
        });


        if (!bcrypt.compareSync(password, user.password)) {
            throw new Error("Wrong crendentials");
        }
        return user;

    } catch (error) {
        throw error;
    }
}

async function main() {
    try {
        await sequelize.sync();
        console.log("BDD connected !");

        const app = express();

        app.use(express.json());
        app.use(cors());

        app.get("/", (req, res) => {

            res.json({ message: "Hello API" });
        });

        app.get("/login", async (req, res) => {
            try {
                const { username, password } = req.body;

                const user = await User.checkLogins(username, password);
                const token = jwt.sign({ username: user.username, role: "ADMIN" }, JWT_SECRET);

                res.setHeaders("Authorization", `${token} Bearer`);
                res.json({
                    message: "Login ok!",
                    data: user
                });

            } catch (error) {
                console.log(error);
                res.status(500).json({ message: "Erreur 500", data: null })
            }
        })
        
        app.get("/users", async (req, res) => {
            try {
                const users = await User.findAll();

                res.json({ message: "All users founds", data: users });

            } catch (error) {
                console.log(error);
                res.status(500).json({ message: "Erreur 500", data: null })
            }
        })

        app.post("/register", async (req, res) => {
            try {
                const { username, password } = req.body;
                const user = await User.create({
                    name:username,
                    password
                });

                res.json(user);


            } catch (error) {
                console.log(error);
                res.status(500).json({ message: "Erreur 500", data: null });
            }
        })


        app.listen(API_PORT, () => console.log(`Server starts on port ${API_PORT}`));

    } catch (error) {

    }
}
main();