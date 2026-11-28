/** Auth: register, log in, the signed-in user. */

export interface AuthRegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

/** Returned by /register and /login — NOT wrapped in `data`. */
export interface AuthResponse {
  name: string;
  email: string;
  token: string;
}

/** What the client keeps about the signed-in user (from AuthResponse). */
export interface User {
  name: string;
  email: string;
}
