import {Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

//Registering the Chart.js features needed to create and display the charts
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

ChartJS.defaults.font.family = "'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', 'Lucida Sans Unicode', Geneva, Verdana, sans-serif";

function RatingBoard(props) {

    //Getting the overall rating information passed down from App
    let summary = props.summary;
    let chartType = props.chartType;
    let chartData = props.chartData;

    //These arrays will hold the labels and values displayed in the chart
    let labels = [];
    let values = [];
    let datasetLabel = "";

    
    //Chart data when displaying average ratings by cuisine
    if (chartType === "cuisine") {
        labels = chartData.map(item => item._id);
        values = chartData.map(item => item.averageRating);
        datasetLabel = "Average Rating by Cuisine";
    }
    
    //Chart data when displaying average ratings by meal category
    if (chartType === "category") {
        labels = chartData.map(item => item._id);
        values = chartData.map(item => item.averageRating);
        datasetLabel = "Average Rating by Category";
    }

    //Chart data when displaying the distribution of star ratings
    if (chartType === "distribution") {
        labels = ["1 Star", "2 Stars", "3 Stars", "4 Stars", "5 Stars"];

        //Finds how many ratings were submitted for each star value
        values = [1, 2, 3, 4, 5].map(star => {
            let result = chartData.find(item => item._id === star);
            let count = 0;

            //If ratings exist for the star value, use their count
            if (result) {
                count = result.totalRatings;
            }

            return count;
        });

        datasetLabel = "Rating Distribution";
    }


    //Creating the data object that Chart.js uses to build the chart
    let chart = {
        labels: labels,
        datasets: [
            {
                label: datasetLabel,
                data: values,
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)',
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(255, 206, 86, 0.2)',
                    'rgba(75, 192, 192, 0.2)',
                    'rgba(153, 102, 255, 0.2)',
                    'rgba(255, 159, 64, 0.2)'
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)'],
                    
                    borderWidth: 1}
                ]
            };

    //Setting the display options for the horizontal bar charts
    let options = {
        responsive: true,
        indexAxis: "y",
        scales: {
            x: {
                beginAtZero: true,
                max: 5}
            },
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: datasetLabel
                }
            }
        };


    //Setting the display options for the doughnut chart
    let doughnutOptions = {
        responsive: true,
        plugins: {
            legend: {
                display: true
            },
            title: {
                display: true,
                text: datasetLabel
            }
        }
    };


     //Displays a horizontal bar chart by default
    let chartDisplay = <Bar data={chart} options={options} />;
    
    //Uses a doughnut chart when showing the rating distribution
    if (chartType === "distribution") {
        chartDisplay = <Doughnut data={chart} options={doughnutOptions} />;
    }


    return (
        <div id="ratingBoard">
            <h2>Overall Ratings</h2>
            
            {/* Displays the total number of ratings and the overall average */}
            <p><strong>Total Ratings:</strong> {summary.totalRatings}</p>
            <p><strong>Overall Average:</strong> {" "} {Number(summary.overallAverage).toFixed(2)} / 5</p>

            <h3>Choose a chart:</h3>

            {/* Letting users choose which rating information to display */}
            <select
                id="chartType"
                value={chartType}
                onChange={(event) => props.setChartType(event.target.value)}>
                <option value="cuisine">Average Rating by Cuisine</option>
                <option value="category">Average Rating by Category</option>
                <option value="distribution">Rating Distribution</option>
            </select>
            
            {/* Displays the selected chart */}
            {chartDisplay}

        </div>
    );
};


export default RatingBoard;
