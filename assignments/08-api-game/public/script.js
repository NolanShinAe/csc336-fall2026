//Searching for HTML webpage for specific elements by their IDs to store in variables to use later
let currentCardImage = document.querySelector("#currentCardImage");
let messageInfo = document.querySelector("#messageInfo");
let streakValue = document.querySelector("#streakValue");
let playerNameInput = document.querySelector("#playerNameInput");
let remainingDeckValue = document.querySelector("#remainingDeckValue");

let startButton = document.querySelector("#startButton");
let higherButton = document.querySelector("#higherButton");
let lowerButton = document.querySelector("#lowerButton");
let saveGameForm = document.querySelector("#saveGameForm");
let saveGameButton = saveGameForm.querySelector("button");

//Creating global variables to use
let deckID;
let currentCard;
let streak = 0;
let remainingDeck;

//Disabling the guess and save buttons before game starts
higherButton.disabled = true;
lowerButton.disabled = true;
saveGameButton.disabled = true;

//Creating a function to convert the playing card values into numbers so Javascript can compare them
function getCardValue(value) {
    if (value === "ACE") {
        return 1;
    }
    if (value === "JACK") {
        return 11;
    }
    if (value === "QUEEN") {
        return 12;
    }
    if (value === "KING") {
        return 13;
    };

    //Converts non-face cards that are strings into numbers
    return Number(value);    
}



//Listens for when the start button is pushed and runs the async function
startButton.addEventListener("click", async (e) => {

    //Sending a request to the back end to the /start route which shuffles the deck and pulls the first card then sends the card, the deck ID, and number of remaining cards back 
    let response = await fetch("/start");
    let data = await response.json();

    //Getting the deckID and the first card information from the server and storing it in the global variables
    deckID = data.deckID;
    currentCard = data.card;

    //Storing the number of remaining cards in the deck and displaying it on webpage so the user can keep track
    remainingDeck = data.remainingDeck;
    remainingDeckValue.innerHTML = remainingDeck;

    //Changing the image source to the URL of the current card from the API to display the card image on the page
    currentCardImage.src = currentCard.image;

    //Resetting the player's streak to 0 whenever a new game starts and updating the streak on the webpage
    streak = 0;
    streakValue.innerHTML = streak;

    //Enabling the guess and save buttons so the player can makes guess and save their score
    higherButton.disabled = false;
    lowerButton.disabled = false;
    saveGameButton.disabled = false;

    //Changing the start button text to restart game and clearing any previous messages or player names in the input field
    startButton.innerHTML = "Restart Game";
    messageInfo.innerHTML = "";
    playerNameInput.value = "";
});



//Creating an async function that accepts a param that tells the function whether a player guessed 'higher' or 'lower'
async function checkGuess(guess) {

    //Sending a request to the back end to the /next route which pulls the next card and sends the next card info and number of remaining cards back
    let response = await fetch(`/next?deckID=${deckID}`);
    let data = await response.json();

    //Storing the new card in a variable and updating the number of cards left in deck and the number displayed on the webpage
    let nextCard = data.card;
    remainingDeck = data.remainingDeck;
    remainingDeckValue.innerHTML = remainingDeck;

    //Converting the value of current card and the next card into numbers using the getCardValue function
    let currentValue = getCardValue(currentCard.value);
    let nextValue = getCardValue(nextCard.value);

    //Checks if the player selected "higher" and if the next card is greater than the current card, if true the streak increases by one
     if (guess === "higher" && nextValue > currentValue) {
        streak++;
        messageInfo.innerHTML = "Correct!";

    //Checks if the player selected "lower" and the next card is less than the current card, if true the streak also increases by one
    } else if (guess === "lower" && nextValue < currentValue) {
        streak++;
        messageInfo.innerHTML = "Correct!";

    } else {
    //Players guesses wrong, displays message, buttons are disabled and leaderboard of top scores is displayed
        messageInfo.innerHTML = "Incorrect! Game over.";
        higherButton.disabled = true;
        lowerButton.disabled = true;
        getLeaderboard();
    };

    //Displays player's current streak
    streakValue.innerHTML = streak;

    //The next card becomes the current card and the image is updated to the new card
    currentCard = nextCard;
    currentCardImage.src = currentCard.image;    

    //Checks if the deck is empty, displays message, and then disables the guess buttons since there are no more cards
    if (remainingDeck === 0) {
        messageInfo.innerHTML = "You finished the deck! Congratulations!"
        higherButton.disabled = true;
        lowerButton.disabled = true;
    };
};



//Listens for when form is submitted and runs the function that saves the game and displays the top scores
 saveGameForm.addEventListener("submit", async (e) => { 
    
    //Stops the browser from reloading because of the form
    e.preventDefault();

    //Getting the player's name from the input and storing it
    let name = playerNameInput.value;

    //Checks if the player's streak is greater than 0 and they entered a name
    if (streak > 0 && name !== "") {

        //Sending a POST request to the /save route to send a player's name and score in JSON to the server to be saved in MongoDB
        await fetch ("/save", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                name: name,
                score: streak
            })
        });

        //Clears name input, disables save game button, displays message, waiting until leaderboard has been retrieved and updated before displaying
        playerNameInput.value = "";
        saveGameButton.disabled = true;
        messageInfo.innerHTML = "Game saved! Check the leaderboard.";
        await getLeaderboard();
    
    //Checks if player tries to save a game with streak of 0, and the score is not sent to the server
    } else if (streak === 0) {
        messageInfo.innerHTML = "You cannot save a game with a streak of 0.";
    };

    //Disabling guess and save buttons after player saves their game
    saveGameButton.disabled = true;
    higherButton.disabled = true;
    lowerButton.disabled = true;
});



//Creating an async function that gets the top scores from MongoDB through the server and displays them on the frontend
async function getLeaderboard() {

    //Sending a request to the /leaderboard route which gets the tops scores and turns the response into a Javascript object
    let response = await fetch("/leaderboard");
    let data = await response.json();

    //Selecting the leaderboard element the page and clearing any previous leaderboards
    let leaderboardList = document.querySelector("#leaderboardList");
    leaderboardList.innerHTML = "";

    //Looping through all top scores in the array from the server and appending a list item that has the player's name and score for each score
    data.forEach((game) => {
        let listElement = document.createElement("li");
        listElement.innerHTML = game.name + " - " + game.score;
        leaderboardList.append(listElement);
    });
};



//Listening for when the player clicks the higher button and then runs the checkGuess function, passing "higher" as the argument
higherButton.addEventListener("click", (e) =>{
    checkGuess("higher");
});

//Listening for when the player clicks the lower button and then runs the checkGuess function, passing "lower" as the argument
lowerButton.addEventListener("click", (e) =>{
    checkGuess("lower");
});