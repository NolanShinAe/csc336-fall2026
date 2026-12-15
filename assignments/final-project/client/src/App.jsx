import { useState, useEffect } from "react";
import RandomMeal from "./RandomMeal";
import RatingBoard from "./RatingBoard";
import "./App.css";


function App() {
  
   //State variables used to store the current meal and rating information
  const [meal, setMeal] = useState("");
  const [selectedRating, setSelectedRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  //State variables used to store the rating stats
  const [summary, setSummary] = useState({totalRatings: 0, overallAverage: 0});

  //Stores which chart the user selected and the data for that chart
  const [chartType, setChartType] = useState("cuisine");
  const [chartData, setChartData] = useState([]);



  //Loads the initial random meal when the app first renders
  useEffect(() => {
    getMeal();
  }, []);

  //Gets the overall rating stats when the app first renders
  useEffect(() => {
    getRatingSummary();
  }, []);
  
  //Gets the new chart data whenever the user changes the selected chart
  useEffect(() => {
    getChartData(chartType);
  }, [chartType]);



  //Fetching a random meal from the Express server
  async function getMeal() {
    let response = await fetch('/api/meal');
    let data = await response.json();

    //Updating the meal and resetting the rating for the new meal
    setMeal(data);
    setSelectedRating(0);
    setSubmitted(false);
  };


  //Sending the user's rating to the Express server
  async function submitRating() {
    let rating = {
      mealId: meal.idMeal,
      mealName: meal.strMeal,
      category: meal.strCategory,
      cuisine: meal.strCountry,
      stars: selectedRating
    };
    
    //Sending the rating object to the server using a POST request
    let response = await fetch('/api/ratings', {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(rating)

    });

    let data = await response.json();
    console.log(data.message);

    //Disabling rating submissions for this meal
    setSubmitted(true);

    //Reloading overall rating stats and currently selected chart
    await getRatingSummary();
    await getChartData(chartType);
  };


  //Fetching the total number of ratings and overall average from the server
  async function getRatingSummary() {
    let response = await fetch("/api/ratings/summary");
    let data = await response.json();
    setSummary(data);
  };
  

  //Fetching the chart data based on the chart type selected by the user
  async function getChartData(type) {
    let response = await fetch(`/api/ratings/${type}`);
    let data = await response.json();
    setChartData(data);
  };
  
  

  return (
  <div>
    <h1>Global Meal Rater</h1>

    {/* Passing the meal information and rating functions to the RandomMeal component */}
    <RandomMeal 
    meal={meal} 
    rating={selectedRating} 
    onRate={setSelectedRating} 
    onNextMeal={getMeal} 
    onSubmit={submitRating}
    submitted={submitted}
    ></RandomMeal>
    
    {/* Passing overall rating stats and chart information to the RatingBoard component */}
    <RatingBoard
    summary={summary} 
    chartType={chartType} 
    setChartType={setChartType}
    chartData={chartData}>
    </RatingBoard>

  </div>
  );
};


export default App;