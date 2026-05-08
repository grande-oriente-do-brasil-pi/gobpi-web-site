import database from "infra/database";

function getProcessesByCustomerId(customerId) {
  return database.query({
    text: "SELECT * FROM processes WHERE customer_id = $1 ORDER BY created_at DESC",
    values: [customerId],
  });
}

export default { getProcessesByCustomerId };
