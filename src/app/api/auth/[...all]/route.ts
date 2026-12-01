/** Every sign-in address (/api/auth/...), handled by Better Auth. */
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/auth";

export const { GET, POST } = toNextJsHandler(auth);
