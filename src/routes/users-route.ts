import { Elysia, t } from "elysia";
import {
  EmailAlreadyExistsError,
  InvalidCredentialsError,
  loginUser,
  registerUser,
} from "../services/users-service";

export const usersRoute = new Elysia({ prefix: "/api/users" })
  .onError(({ code, set }) => {
    if (code === "VALIDATION") {
      set.status = 400;
      return {
        error: "Input tidak valid",
      };
    }
    if (code === "PARSE") {
      set.status = 400;
      return {
        error: "Format JSON tidak valid",
      };
    }
  })
  .post(
    "/",
    async ({ body, set }) => {
      const name = body.name.trim();
      const email = body.email.trim();

      if (!name || !email || !body.password) {
        set.status = 400;
        return {
          error: "Name, email, dan password wajib diisi",
        };
      }

      if (!email.includes("@") || /\s/.test(email)) {
        set.status = 400;
        return {
          error: "Format email tidak valid",
        };
      }

      try {
        await registerUser({
          name,
          email,
          password: body.password,
        });
        set.status = 201;
        return {
          data: "OK",
        };
      } catch (error) {
        if (error instanceof EmailAlreadyExistsError) {
          set.status = 409;
          return {
            error: "Email sudah terdaftar",
          };
        }
        set.status = 500;
        return {
          error: "Terjadi kesalahan pada server",
        };
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1, maxLength: 255 }),
        email: t.String({ minLength: 1, maxLength: 255 }),
        password: t.String({ minLength: 1 }),
      }),
    },
  )
  .post(
    "/login",
    async ({ body, set }) => {
      const email = body.email.trim();

      if (!email || !body.password) {
        set.status = 400;
        return {
          error: "Email dan password wajib diisi",
        };
      }

      if (!email.includes("@") || /\s/.test(email)) {
        set.status = 400;
        return {
          error: "Format email tidak valid",
        };
      }

      try {
        const token = await loginUser({
          email,
          password: body.password,
        });
        set.status = 200;
        return {
          data: token,
        };
      } catch (error) {
        if (error instanceof InvalidCredentialsError) {
          set.status = 401;
          return {
            error: "Email atau password salah",
          };
        }
        set.status = 500;
        return {
          error: "Terjadi kesalahan pada server",
        };
      }
    },
    {
      body: t.Object({
        email: t.String({ minLength: 1, maxLength: 255 }),
        password: t.String({ minLength: 1 }),
      }),
    },
  );
