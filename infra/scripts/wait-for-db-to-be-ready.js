const { exec } = require("node:child_process");

let dotCount = 0;
const waitingMessage = "🟡 Aguardando banco de dados";

function checkDatabase() {
  exec(
    "docker exec postgres-dev pg_isready --host localhost",
    (error, stdout) => {
      if (stdout.includes("accepting connections")) {
        process.stdout.write(`\r${waitingMessage}...\n`);
        process.stdout.write("🟢 Banco de dados disponível!         \n");
        return;
      }

      dotCount = (dotCount % 3) + 1;
      const dots = ".".repeat(dotCount).padEnd(3, " ");
      process.stdout.write(`\r${waitingMessage}${dots}`);

      setTimeout(checkDatabase, 1000);
    },
  );
}

process.stdout.write(waitingMessage);
checkDatabase();
