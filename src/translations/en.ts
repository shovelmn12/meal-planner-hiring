export const en = {
  kitchen: {
    dashboard: {
      title: 'Resident Meal Orders',
      subtitle: 'Select a resident to take their order.',
      date: 'Date',
      meal: 'Meal',
      progress: 'Progress: {{done}} / {{total}} Residents Ordered',
      loading: 'Loading residents...',
      room: 'Room',
      submit: 'Submit Order',
      saving: 'Saving...',
      cancel: 'Cancel',

      // Form Labels
      standardPlan: 'Standard Plan',
      bread: 'Bread Preference',
      prep: 'Preparation',
      spreads: 'Spreads',
      beverage: 'Beverage',
      additions: 'Additions',

      // Lunch Specifics
      portionSize: 'Portion Size',
      soup: 'Include Soup',
      dessert: 'Include Dessert',
      specialPrep: 'Special Preparation',
      restrictions: 'Restrictions',

      // Dinner Specifics
      puree: 'Puree',
      noFish: 'No Fish',

      // Notes
      notes: 'General Notes',
      notesPlaceholder: 'e.g. Extra sugar, cut into small pieces...',

      // Dropdowns
      selectPlaceholder: 'Select...',
    },

    // --- DATABASE OPTION TRANSLATIONS ---
    order: {
      meal: {
        // System Status
        status: {
          pending: 'Pending',
          prepared: 'Prepared',
          ready: 'Ready/Served',
          missing: 'Missing/Skipped',
        },
        // Meal Types
        type: {
          breakfast: 'Breakfast',
          lunch: 'Lunch',
          dinner: 'Dinner',
        },
        // Breads
        bread: {
          roll: 'Bread Roll',
          wholegrain_roll: 'Whole Grain Roll',
          grey_bread: 'Grey Bread',
          wholegrain_bread: 'Whole Grain Bread',
          white_bread: 'White Bread',
          crispbread: 'Crispbread',
        },
        // Preparation
        preparation: {
          sliced: 'Sliced',
          smeared: 'Smeared',
        },
        // Spreads
        spread: {
          butter: 'Butter',
          margarine: 'Margarine',
          jam: 'Jam',
          diabetic_jam: 'Diabetic Jam',
          honey: 'Honey',
          cheese: 'Cheese',
          quark: 'Quark',
          sausage: 'Sausage',
        },
        // Beverages
        beverage: {
          coffee: 'Coffee',
          tea: 'Tea',
          cocoa: 'Cocoa',
          milk_hot: 'Hot Milk',
          milk_cold: 'Cold Milk',
        },
        // Additions
        addition: {
          sugar: 'Sugar',
          sweetener: 'Sweetener',
          creamer: 'Coffee Creamer',
        },
        // Lunch Portions
        portion: {
          small: 'Small Portion',
          large: 'Large Portion',
          vegetarian: 'Whole-food Vegetarian',
        },
        // Lunch Special Prep
        specialPrep: {
          none: 'None',
          pureed_food: 'Pureed Food',
          pureed_meat: 'Pureed Meat',
          sliced_meat: 'Sliced Meat',
          mashed_potatoes: 'Mashed Potatoes',
        },
        // Restrictions
        restriction: {
          no_fish: 'No Fish',
          fingerfood: 'Fingerfood',
          only_sweet: 'Only Sweet',
        },
      },
    },
  },
}

export default en
