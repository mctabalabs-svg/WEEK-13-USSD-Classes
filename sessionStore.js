// sessionStore.js
//it saves the state of a USSD session in a Redis database, allowing the application to maintain context across multiple interactions with the user.
const { getClient } = require("./config/redis");
//TTL (Time To Live) is set to 300 seconds (5 minutes), which is a bit more than the maximum duration of a USSD session. 
// This means that if a session is inactive for more than 5 minutes, 
// it will be automatically removed from the Redis database, helping to manage memory and ensure that stale sessions do not persist indefinitely.
const SESSION_TTL = 300; // 5 minutes -- a bit more than the USSD max.

// The `key` function generates a Redis key for storing session data based on the `sessionId`.
function key(sessionId) {
  return `ussd:session:${sessionId}`;
}
// The `get` function retrieves the session data for a given `sessionId` from Redis.
//raw is the raw string data retrieved from Redis, which is then parsed into a JavaScript object.   
// If there is no session data (i.e., `raw` is null), it returns a default session object with a state of "welcome" and an empty context.
async function get(sessionId) {
  const client = await getClient();
  const raw = await client.get(key(sessionId));
  if (!raw) {
    return { state: "welcome", context: {} };
  }
  return JSON.parse(raw);
}

// The `set` function stores the session data for a given `sessionId` in Redis.
// The session data is stringified into JSON format before being stored, and it is set to expire after the defined 
// `SESSION_TTL` to ensure that old sessions are cleaned up automatically.
async function set(sessionId, data) {
  const client = await getClient();
  await client.set(key(sessionId), JSON.stringify(data), { EX: SESSION_TTL });
}
// The `destroy` function removes the session data for a given `sessionId` from Redis.
//del--it deletes the key-value pair associated with the sessionId from the Redis database, effectively ending the session and freeing up resources.
async function destroy(sessionId) {
  const client = await getClient();
  await client.del(key(sessionId));
}

module.exports = { get, set, destroy };