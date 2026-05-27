// // index.js
// //it set up an express http server that handles USSD requests from Africa's Talking. 
// // The server listens for POST requests at the /ussd endpoint, processes the incoming data, and responds with appropriate USSD messages based on user input.

// require("dotenv").config();// Load environment variables from a .env file, allowing you to manage configuration settings securely and conveniently.
// //it import & create an app instance
// const express = require("express");
// const app = express();
// // we are registering a middleware to parse URL-encoded data from incoming requests. 
// // This is necessary because Africa's Talking sends USSD requests with the content type `application/x-www-form-urlencoded`, 
// // which means the data is sent in a format that needs to be parsed into a JavaScript object for easier handling in our application.
// // IMPORTANT: AT posts `application/x-www-form-urlencoded`, NOT JSON.
// app.use(express.urlencoded({ extended: false }));

// app.post("/ussd", (req, res) => {
//     //4 fields at always sends
//     //the sessionId is a unique identifier for the USSD session, 
//     // serviceCode is the code that the user dialed to access the USSD service, 
//     // phoneNumber is the user's phone number,
//     // text is the input from the user that represents their navigation through the USSD menu.
//   const { sessionId, serviceCode, phoneNumber, text } = req.body;

//   console.log("USSD hit:", { sessionId, serviceCode, phoneNumber, text });
// //it initializes an empty string response variable that will be used to build the USSD response based on the user's input (text).
//   let response = "";
// //if it starts with con it means the user can continue navigating through the menu, while if it starts with end it means the session will be terminated after sending the response.
// // \n it is used to create a new line in the USSD response, allowing for better formatting of the menu options.
//   if (text === "") {
//     // First page of the session.
//     response = "CON Welcome to Jetlink Boda\n";
//     response += "1. Request a ride\n";
//     response += "2. My rides\n";//rides is the me
//     response += "3. Support";
//   } else if (text === "1") {
//     response = "END You picked: Request a ride. We will come back to this on Day 2.";
//   } else if (text === "2") {
//     response = "END You picked: My rides.";
//   } else if (text === "3") {
//     response = "END You picked: Support.";
//   } else {
//     response = "END Invalid option. Please try again.";
//   }

//   res.set("Content-Type", "text/plain");//contect type is set to text/plain, which is the expected format for USSD responses. This ensures that Africa's Talking can correctly interpret the response and display it to the user.
//   res.send(response);
// });

// const PORT = process.env.PORT || 5001;
// app.listen(PORT, () => {
//   console.log(`USSD server running on :${PORT}`);
// });// Finally, the server listens on a specified port (defaulting to 5001 if not set in the environment variables) and logs a message to the console when it is running.


// index.js
require("dotenv").config();
const express = require("express");
const session = require("./sessionStore");
const states = require("./states");

const app = express();
app.use(express.urlencoded({ extended: false }));

app.post("/ussd", async (req, res) => {
  const { sessionId, text } = req.body;
// The `text` field contains the user's input, which is a string that represents their navigation through the USSD menu.
// The code splits the `text` string by the asterisk (`*`) character, which is commonly used in USSD applications to separate different levels of menu input. 
// The `latestInput` variable captures the most recent input from the user, which is the last part of the split string. 
// If the `text` is empty, it defaults to an empty string, indicating that this is the first interaction in the session.
  const parts = text.split("*");
  const latestInput = text === "" ? "" : parts[parts.length - 1];
// The code retrieves the current session state and context for the given `sessionId` using the `session.get` function. 
// The `state` variable represents the current state of the USSD session, while the `context` variable holds any additional data that needs to be persisted across states.
  const { state, context } = await session.get(sessionId);
  const handler = states[state] || states.welcome;

  const { response, nextState, nextContext } = handler(latestInput, context);
// After processing the user's input and determining the appropriate response, the code checks if the response starts with "END". 
// If it does, it means the session should be terminated, and the session data is destroyed using `session.destroy(sessionId)`. 
// If the response does not start with "END", it means the session should continue, and the new state and context are saved using `session.set(sessionId, { state: nextState, context: nextContext })`.
  if (response.startsWith("END")) {
    await session.destroy(sessionId);
  } else {
    await session.set(sessionId, { state: nextState, context: nextContext });
  }

  res.set("Content-Type", "text/plain");
  res.send(response);
});

app.listen(process.env.PORT || 5001, () => {
  console.log("USSD server running");
});