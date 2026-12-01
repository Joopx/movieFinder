import {randomBytes} from "crypto";

export const generatePartyCode = () =>{
    return randomBytes(4).toString("hex").toUpperCase();
}

