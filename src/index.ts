import { Elysia } from "elysia";
import { healthRoutes } from "./routes/health";
import { usersRoute } from "./routes/users-route";

const port = Number(process.env.PORT ?? 3000);

export const app = new Elysia()
  .get("/", () => ({
    name: "belajar-vibe-coding",
    status: "running",
  }))
  .use(healthRoutes)
  .use(usersRoute)
  .listen(port);

console.log(
  `Server is running at http://${app.server?.hostname}:${app.server?.port}`,
);
