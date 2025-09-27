require('dotenv').config();

const express= require('express');
const app = express();
const PORT= process.env.PORT ||3000;

const {nanoid} = require('nanoid');

const Url= require('./models/url');

const mongoose = require('mongoose');

app.use(express.json());

mongoose.connect(process.env.MONGO_URI,{
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => {
    console.log('MongoDB connected');
}).catch((err) => {
    console.error('MongoDB connection error:', err);
});



app.get('/',(req, res) =>{
    res.send ('hello, world! our url shortener is running')
});


app.post('/api/shorten', async (req, res) =>{
    const {originalUrl}= req.body;  // request body toh originalUrl lai ke aayo
    // const baseUrl= 'http://localhost:3000'; // base url define kitta 

    // now check kariye ki originalUrl hega saade kol
    if(!originalUrl){
        return res.status(400).json({error: 'originalUrl is required'});
    }

    try{
        let url= await Url.findOne({originalUrl : originalUrl});

        if(url){   
            // je the url exist kr reha taan , return kardo existing short url
            res.json({ shortUrl: `/${url.shortCode}` });
        }
        else{

            const shortCode= nanoid(7); // generate karo 7 character short code;

            const newUrl= new Url({
                originalUrl: originalUrl,
                shortCode: shortCode,
            });

            await newUrl.save();
            res.status(201).json({shortUrl:`/${shortCode}`});

        }
    }
    catch(error){
        console.error(error);
        res.status(500).json({error: 'Server error'});
    }
});

app.get('/:shortCode', async(req, res)=> {
    try{
       
        
       const{shortCode}= req.params;
       const url= await Url.findOne({shortCode: shortCode}); 

       if(url){
        url.clickCount++;
        await url.save();

        return res.redirect(url.originalUrl)
       }
       else{
        return res.status(404).json('url not found')
       }
    }

    catch(error){
        console.error(error);
        res.status(500).json('Server error');
    }
});

app.listen(PORT,()=>{
    console.log(`Server is running on http://localhost:${PORT}`);
})