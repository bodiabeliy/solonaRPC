require('dotenv').config()
const db = require('mongoose')

const express = require("express")
const cors = require('cors')
const config  = require("config")
const app = express()

const tradeRouter = require("./routes/trades")


app.use(cors({
    origin: '*',
    allowedHeaders:'*'
}));

app.use(express.json())

app.use('/', tradeRouter)



const PORT = process.env.PORT || config.get("ServerPort")
const serverStart = async () => {
    try {
        db.set('strictQuery', false);
        await db.connect(`${process.env.DB_URL}`)
        app.listen(PORT, () => {
            console.log(`Server was started on ${PORT}`);
        })        
    } catch (e) {
        
    }
}
serverStart()