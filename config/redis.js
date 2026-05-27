// config/redis.js
//it creates a Redis client using the `redis` library, 
//which allows the application to interact with a Redis database for storing and retrieving data related to USSD sessions. 
// The client is configured to connect to a Redis server specified by the `REDIS_URL` environment variable, or it defaults to `redis://localhost:6379` if the environment variable is not set. 
// The module exports an asynchronous function `getClient` that ensures the Redis client is connected before returning it, allowing other parts of the application to use the Redis client for their operations.
const { createClient } = require("redis");

//createClient it create a javascript object that nows how to talk to a redis server 
//communication bridge btwn node.js app & redis server
const client = createClient({
    //create redis client--- actual redis connection configuration
  url: process.env.REDIS_URL || "redis://localhost:6379",
  //redis----is the protocol used to communicate with the redis server
  //localhost---it runs on the computer where the application is running
  //6379---is the default port on which the redis server listens for incoming connections
});
//listen for errors----redis server stopped ,wrong port,network failure,auth failure
client.on("error", (err) => {
  console.error("Redis error:", err);
});
//thiis is a flag var--prevent multiple unnecessary redis connections
let connected = false;
//reusable getter fuction-- safetyreturn the redis client instance, ensuring that it is connected before use. 
//This function can be called from other parts of the application whenever they need to interact with the Redis database, without worrying about the connection state.
async function getClient() {
  if (!connected) {
    await client.connect();
    connected = true;
  }
  return client;
}

module.exports = { getClient };