function StarRating(props) {

    //Setting the default text for the submit button
    let buttonText = "Submit Rating";

    //Changing the button text after a user submits their rating
    if (props.submitted) {
        buttonText = "Rating Submitted!";
    }

    return (
        <div id="starRating">
            <h3>Rate this meal!</h3>

            {/* Creating five buttons, one for each star rating */}
            {[1, 2, 3, 4, 5].map((star) => (
                <button 
                key={star} 

                //Calling the onRate function passed from the parent when a star is clicked
                onClick={() => props.onRate(star)} 

                //Prevents a user from changing their rating after submitting
                disabled={props.submitted}> {star} ⭐ 
                </button> ))}
                
            {/* Displaying the rating currently selected by a user */}
            <p>Your rating: {props.rating} / 5</p>


            <button 
            //Calling the onSubmit function passed from the parent when clicked
            onClick={props.onSubmit} 

            //Disabling the submission button until a rating is selected, or if already submitted
            disabled={props.rating === 0 || props.submitted}> {buttonText}
            </button>
        </div>

    );
};


export default StarRating;