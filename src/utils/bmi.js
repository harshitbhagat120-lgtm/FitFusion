/**
 * Calculates BMI based on weight (kg) and height (cm).
 * Formula: BMI = Weight / ((Height / 100)^2)
 * @param {number} weight - Weight in kilograms
 * @param {number} height - Height in centimeters
 * @returns {number} BMI rounded to one decimal place
 */
export const calculateBMI = (weight, height) => {
  if (!weight || !height || weight <= 0 || height <= 0) return 0;
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  return Math.round(bmi * 10) / 10; // Round to 1 decimal place
};

/**
 * Determines BMI Category based on BMI score.
 * Underweight (<18.5)
 * Normal (18.5–24.9)
 * Overweight (25–29.9)
 * Obese (30+)
 * @param {number} bmi - BMI score
 * @returns {string} Category name
 */
export const getBMICategory = (bmi) => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi >= 18.5 && bmi < 25) return 'Normal';
  if (bmi >= 25 && bmi < 30) return 'Overweight';
  return 'Obese';
};

/**
 * Returns health recommendations based on BMI category.
 * @param {string} category - BMI Category
 * @returns {object} Recommendations containing diet, exercise, and water_intake
 */
export const getRecommendations = (category) => {
  const normCategory = (category || '').toLowerCase();
  
  switch (normCategory) {
    case 'underweight':
      return {
        diet: ['Milk', 'Eggs', 'Rice', 'Banana', 'Dry Fruits', 'Peanut Butter'],
        exercise: ['Strength Training', 'Light Yoga'],
        water_intake: 2.5
      };
    case 'normal':
      return {
        diet: ['Fruits', 'Vegetables', 'Chicken', 'Fish', 'Whole Grains'],
        exercise: ['Walking', 'Running', 'Gym', 'Cycling'],
        water_intake: 3.0
      };
    case 'overweight':
      return {
        diet: ['Salad', 'Oats', 'Green Vegetables', 'Lean Protein'],
        exercise: ['Running', 'Cycling', 'Swimming', 'Cardio'],
        water_intake: 3.5
      };
    case 'obese':
      default:
      return {
        diet: ['High Fiber Foods', 'Vegetables', 'Low Sugar', 'Lean Protein'],
        exercise: ['Walking', 'Low Impact Cardio', 'Swimming', 'Yoga'],
        water_intake: 4.0
      };
  }
};
