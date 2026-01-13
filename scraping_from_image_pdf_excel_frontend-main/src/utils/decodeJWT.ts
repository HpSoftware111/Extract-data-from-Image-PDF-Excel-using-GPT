import { jwtDecode } from "jwt-decode";

interface DecodedResponse {
  response: any;
  exp: number;
}

export const decodeJWT = (token: string): any => {
  try {
    const decoded: DecodedResponse = jwtDecode(token);
    return decoded.response;  
  } catch (error) {
    console.error("Failed to decode JWT", error);
    throw new Error("Invalid response from server.");
  }
};