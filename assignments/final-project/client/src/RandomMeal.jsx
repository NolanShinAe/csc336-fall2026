import MealDetails from "./MealDetails";
import StarRating from "./StarRating";


//Component that combines the meal information and rating features
function RandomMeal(props) {

    return (
        <div id="randomMeal">

            {/* Passing the current meal information to the MealDetails component */}
            <MealDetails meal={props.meal}></MealDetails>

             {/* Passing the selected rating and rating functions to StarRating */}
            <StarRating 
            rating={props.rating} 
            onRate={props.onRate} 
            onSubmit={props.onSubmit} 
            submitted={props.submitted}
            ></StarRating>

            {/* Calling the function from App to get another random meal when clicked */}
            <button onClick={props.onNextMeal}>Get Another Meal</button>
        </div>
    );
};

export default RandomMeal;