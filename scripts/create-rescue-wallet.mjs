import {createClient,CELO,signerFromPrivateKey} from "@altananetwork/sdk"; import {generatePrivateKey} from "viem/accounts"; import fs from "fs";
const pk=generatePrivateKey(); const signer=signerFromPrivateKey(pk);
const client=createClient({chains:[{...CELO,provisionAlso:[]}],appCode:"celo_88d4579099a8",agentIdentity:false});
const w=await client.createWallet({signer});
fs.appendFileSync(new URL("../.env", import.meta.url),`RESCUE_ADMIN_PRIVATE_KEY=${pk}\nRESCUE_WALLET_ADDRESS=${w.address}\n`);
console.log(JSON.stringify(w,(k,v)=>typeof v=="bigint"?v.toString():(k==="signer"?undefined:v)));
