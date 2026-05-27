// states/welcome.js
//USSD state handler for the welcome screen
//input is what the user has dialed so far, 
// context is the session context which can hold any data we want to persist across states
module.exports = function welcome(input, context) {
    // If the input is empty, it means this is the first interaction, so we show the welcome message and options.
  if (input === "") {
    return {
      response: "CON Jetlink Boda\n1. Book a ride\n2. My rides\n3. Support",
      nextState: "welcome",
      nextContext: context,
    };
  }
// If the user selects option 1, we transition to the "choose_pickup" state where they can start the booking process.
  if (input === "1") {
    return {
      response:
        "CON Pick up from?\n1. Yaya\n2. Valley Arcade\n3. Sarit\n0. Back",
      nextState: "choose_pickup",
      nextContext: context,
    };
  }
// If the user selects option 2, we show them their rides (this is a placeholder for now, as the actual ride data will be implemented on Day 3).
  if (input === "2") {
    return {
      response: "END Your rides: (coming on Day 3)",
      nextState: "done",
      nextContext: context,
    };
  }
// If the user selects option 3, we provide them with support information and end the session.
  if (input === "3") {
    return {
      response: "END Call +254712000000 for support.",
      nextState: "done",
      nextContext: context,
    };
  }

  return {
    response: "CON Invalid option.\n1. Book a ride\n2. My rides\n3. Support",
    nextState: "welcome",
    nextContext: context,
  };
};