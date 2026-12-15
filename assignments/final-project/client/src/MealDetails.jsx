function MealDetails(props) {

    //Getting the meal information passed down from the parent component
    let meal = props.meal;

    //Displaying a loading message if the meal data has not loaded yet
    if (!meal) {
        return <p>Loading meal...</p>
    };

    return (
    <div id="mealDetails">

        {/* Display the meal's name, image, category, and country of origin */}
        <h2>{meal.strMeal}</h2>
        <img src={meal.strMealThumb} alt={meal.strMeal} width="500"></img>
        <p><strong>Category:</strong> {meal.strCategory}</p>
        <p><strong>Cuisine:</strong> {meal.strCountry}</p>

        {/* Displaying the cooking instruction from the api */}
        <p><strong>Instructions:</strong></p>
        <p>{meal.strInstructions}</p>
    </div>
    );
};

export default MealDetails;