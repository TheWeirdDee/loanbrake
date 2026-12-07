import {verifyTx} from "@celo/attribution-tags"; import {createPublicClient,http} from "viem"; import {celo} from "viem/chains";
const c=createPublicClient({chain:celo,transport:http("https://forno.celo.org")});
for(const h of process.argv.slice(2)){console.log(h, JSON.stringify(await verifyTx({client:c,hash:h}),(k,v)=>typeof v=="bigint"?v.toString():v))}
