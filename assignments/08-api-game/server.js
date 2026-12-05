import express from "express";
import "dotenv/config";
import { MongoClient } from "mongodb";



//Creates and initializes an Express application, storing it in a variable 
const app = express();
//Checks if a PORT environment variable exists, if not the server uses port 3000
const port = process.env.PORT || 3000;


//Express public serves the static files in the "public" folder
app.use(express.static("public"));
//Reads incoming JSON request data and turns the data into a Javascript object
app.use(express.json());


//Connecting to the(my) MongoClient using connection string in .env file
let client = new MongoClient(process.env.MONGODB_URI);
await client.connect();


//Creating a database in Mongo called 'a08' and creating a collection in that database called 'scores'
let database = client.db("a08");
let scores = database.collection("scores");



//Creating a GET route that shuffles the deck and get the first card
app.get("/start", async (req, res) => {

    //Sending a request to the card API to get and shuffle a deck of cards, converting into a Javascript object and storing in a variable
    let response = await fetch("https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1");
    let data = await response.json();

    //Storing unique ID of the shuffled deck in a variable, sending another request to the API to draw a card from the shuffled deck
    let deckID = data.deck_id;
    let cardResponse = await fetch(`https://deckofcardsapi.com/api/deck/${deckID}/draw/?count=1`);
    let cardData = await cardResponse.json();
    
    //Sending the unique ID, first card that was drawn, and the number of remaining cards in the deck to the front end
    res.json({
        deckID: deckID,
        card: cardData.cards[0],
        remainingDeck: cardData.remaining
    });

    //Sending a message to the server's terminal to confirm the route ran
    console.log("Game started.");
});



//Creating another GET route that draws the next card to be used to compare with the first card and then become current card
app.get("/next", async(req, res) => {
    
    //Sending a request to the API to draw the next the card from the same deck using the deck ID from the query parameters in the URL
    let deckID = req.query.deckID;
    let response = await fetch(`https://deckofcardsapi.com/api/deck/${deckID}/draw/?count=1`);
    let data = await response.json();

    //Sending the next card and the number of remaining cards to the front end
    res.json({
        card: data.cards[0],
        remainingDeck: data.remaining
    });

    //Sending a message to the server's terminal to confirm the next card was pulled.
    console.log("Next card pulled.");
})



//Creating a POST route that saves a player's score into MongoDB, specifically in the 'scores' collection in 'a08' database
app.post("/save", async (req, res) => {

    //Creating a Javascript object that contains the player's name and score sent from the frontend
    let gameScore = {
        name: req.body.name,
        score: req.body.score
    };

    //Inserting a gameScore object into the 'scores' collection in MongoDB, which saves the player's score
    await scores.insertOne(gameScore);

    //Sending a message back to the front end because every request from the front end needs a response.
    res.json({message: "Game score saved."});

    //Sending a message to the server's terminal to confirm a player's score was saved.
    console.log("Score saved.");
});



//Creating a GET route that gets the best scores from the 'score' collection to display on the front end's leaderboard
app.get("/leaderboard", async (req, res) => {

    //Searches the 'scores' collection from high to low for 10 scores(documents) and converts the results into a Javascript array
    let bestScores = await scores.find().sort({score: -1}).limit(10).toArray();

    //Sending the ten highest scores to the front end in JSON format
    res.json(bestScores);

    //Sending a message to the terminal to confirm the route ran
    console.log("Best game scores retrieved.");
})



//Listening for requests on server PORT or 3000
app.listen(port);