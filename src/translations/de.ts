export const de = {
  kitchen: {
    dashboard: {
      title: 'Bewohner-Mahlzeiten',
      subtitle: 'Wählen Sie einen Bewohner aus, um die Bestellung aufzunehmen.',
      date: 'Datum',
      meal: 'Mahlzeit',
      progress: 'Fortschritt: {{done}} / {{total}} Bewohner bestellt',
      loading: 'Lade Bewohner...',
      room: 'Zimmer',
      submit: 'Bestellung speichern',
      saving: 'Speichert...',
      cancel: 'Abbrechen',

      // Dashboard Form Labels
      standardPlan: 'Standardplan',
      bread: 'Brotwahl',
      prep: 'Zubereitung',
      spreads: 'Belag',
      beverage: 'Getränk',
      additions: 'Zusätze',
      portionSize: 'Portionsgröße',
      soup: 'Mit Suppe',
      dessert: 'Mit Dessert',
      specialPrep: 'Besondere Zubereitung',
      restrictions: 'Einschränkungen',
      puree: 'Brei',
      noFish: 'Ohne Fisch',
      notes: 'Allgemeine Notizen',
      notesPlaceholder: 'z. B. Extra Zucker, klein schneiden...',
      selectPlaceholder: 'Bitte wählen...',
    },

    // --- DATABASE OPTION TRANSLATIONS ---
    order: {
      meal: {
        // System Status
        status: {
          pending: 'Ausstehend',
          prepared: 'Zubereitet',
          ready: 'Serviert',
          missing: 'Fehlt/Ausgelassen',
        },
        // Meal Types
        type: {
          breakfast: 'Frühstück',
          lunch: 'Mittagessen',
          dinner: 'Abendessen',
        },
        // Breads
        bread: {
          roll: 'Brötchen',
          wholegrain_roll: 'Vollkornbrötchen',
          grey_bread: 'Graubrot',
          wholegrain_bread: 'Vollkornbrot',
          white_bread: 'Weißbrot',
          crispbread: 'Knäckebrot',
        },
        // Preparation
        preparation: {
          sliced: 'Geschnitten',
          smeared: 'Geschmiert',
        },
        // Spreads
        spread: {
          butter: 'Butter',
          margarine: 'Margarine',
          jam: 'Konfitüre',
          diabetic_jam: 'Diab. Konfitüre',
          honey: 'Honig',
          cheese: 'Käse',
          quark: 'Quark',
          sausage: 'Wurst',
        },
        // Beverages
        beverage: {
          coffee: 'Kaffee',
          tea: 'Tee',
          cocoa: 'Kakao',
          milk_hot: 'Milch heiß',
          milk_cold: 'Milch kalt',
        },
        // Additions
        addition: {
          sugar: 'Zucker',
          sweetener: 'Süßstoff',
          creamer: 'Kaffeesahne',
        },
        // Lunch Portions
        portion: {
          small: 'Kleine Portion',
          large: 'Große Portion',
          vegetarian: 'Vollwertkost Vegetarisch',
        },
        // Lunch Special Prep
        specialPrep: {
          none: 'Keine',
          pureed_food: 'Passierte Kost',
          pureed_meat: 'Passiertes Fleisch',
          sliced_meat: 'Geschnittenes Fleisch',
          mashed_potatoes: 'Kartoffelbrei',
        },
        // Restrictions
        restriction: {
          no_fish: 'Ohne Fisch',
          fingerfood: 'Fingerfood',
          only_sweet: 'Nur Süß',
        },
      },
    },
  },
}

export default de
