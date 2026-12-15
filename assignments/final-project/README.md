# Global Meal Rater
Render link: https://christine-final-project.onrender.com/
## About
The Global Meal Rater is a app that allows users to discover random meals from around the world and
rate them on a scale of 1 to 5 stars. The app gets the random meal information from TheMealDB API.
Users can submit ratings, which are saved in a MongoDB database.
The app also displays overall rating statistics, which includes the total number of ratings, the overall average
rating, average ratings by cuisine and category, and the distribution of star ratings.

## Going Deeper
For going deeper, I chose to use an external library. I used Chart.js with react-chartjs-2 to create three different charts that visualize the meal ratings.
- Average Rating by Cuisine - displays a horizontal bar chart of the average user rating for each cuisine.
- Average Rating by Category - displays a horizontal bar chart of the average user rating for each category.
- Rating Distribution - displays a doughnut chart to show how many 1-star, 2-star, 3-star, 4-star, and 5-star ratings have been submitted.  

Users can select which chart they want to view using the dropdown menu and it updates as ratings are submitted. There are 192 possible countries that could be listed under the cuisine chart and 14 possible categories for the category chart.

### Files To Look At:
1. `client/src/RatingBoard.jsx` - Uses Chart.js with react-chartjs-2 to create and display the charts.
2. `client/src/App.jsx` - Gets the chart data from the server and manages the selected chart type.
3. `server/server.js` - Contains the API routes and MongoDB aggregation queries that calculate the chart data.