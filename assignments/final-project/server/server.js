import express from "express";
import "dotenv/config";
import { MongoClient } from "mongodb";


const app = express();
const port = process.env.PORT || 3000;


//Serves the React frontend from the public folder
app.use(express.static("public"));
//Reads incoming JSON request data and convert it into a JavaScript object
app.use(express.json());


//Connecting to the MongoClient using connection string in .env file
let client = new MongoClient(process.env.MONGODB_URI);
await client.connect();


//Creating a 'final' database and 'ratings' collection
let database = client.db("final");
let ratings = database.collection("ratings");



//Creating a GET route gets a random meal from the api
app.get("/api/meal", async (req, res) => {

    let response = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
    let data = await response.json();
    
    //Sending the meal info back to the React frontend
    res.json(data.meals[0]);

    console.log("Meal selected.");
});



//Creating a POST route that saves a user's meal rating into MongoDB
app.post("/api/ratings", async (req, res) => {

    //Creating a rating object using the info from frontend
    let rating = {
        mealId: req.body.mealId,
        mealName: req.body.mealName,
        category: req.body.category,
        cuisine: req.body.cuisine,
        stars: req.body.stars
    };

    //Inserting the new rating document into the 'ratings' collection
    await ratings.insertOne(rating);

    console.log("Rating saved.");

    res.json({message: "Rating saved in db."});
});



//Creating a GET route that gets total number of ratings and overall average
app.get("/api/ratings/summary", async (req, res) => {

    //Using MongoDB aggregation to calculate stats across all ratings
    let summary = await ratings.aggregate([
        {
            $group: {
                _id: null, //Groups all ratings together
                totalRatings: { $sum: 1 }, //Counts the number of rating documents
                overallAverage: { $avg: "$stars" } //Calculates the average star rating
            }
        }
    ]).toArray();

    //Sending total and overall average to frontend
    res.json(summary[0]);

    console.log("Ratings retrieved.");
})



//Creating a GET route that calculates the average rating by cuisine/country
app.get("/api/ratings/cuisine", async (req, res) => {

    let cuisineRatings = await ratings.aggregate([
        {
            $group: {
                _id: "$cuisine", //Groups documents by cuisine
                averageRating: { $avg: "$stars" },
                totalRatings: { $sum: 1 }
            }
         },
        {
            //Sorting the cuisines from high average rating to low
            $sort: {
                averageRating: -1
            }
        }
    ]).toArray();

    //Sending back to frontend
    res.json(cuisineRatings);
});



//Creating a GET route that calculates the average rating by meal category
app.get("/api/ratings/category", async (req, res) => {

    let categoryRatings = await ratings.aggregate([
        {
            $group: {
                _id: "$category", //Groups documents by category
                averageRating: { $avg: "$stars" },
                totalRatings: { $sum: 1 }
            }
        },
        {
            //Sorting from high to low
            $sort: {
                averageRating: -1
            }
        }
    ]).toArray();

    //Sending to frontend
    res.json(categoryRatings);
});


//Creating a GET route that counts how many times each star rating has been submitted
app.get("/api/ratings/distribution", async (req, res) => {

    let ratingDistribution = await ratings.aggregate([
        {
            $group: {
                _id: "$stars", //Groups documents by number of stars
                totalRatings: { $sum: 1 }
            }
        },
        {
            //Sorting from 1 star to 5 stars
            $sort: {
                _id: 1
            }
        }
    ]).toArray();

    //Sending to frontend
    res.json(ratingDistribution);
});



//Starting the server and listening for incoming requests
app.listen(port, () => {
    console.log("Server running on http://localhost:" + port);
});