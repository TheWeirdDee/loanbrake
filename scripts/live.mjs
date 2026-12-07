import {createClient,CELO,signerFromPrivateKey,serializeSession,deserializeSession} from "@altananetwork/sdk";
import {encodeFunctionData,parseAbi} from "viem"; import {generatePrivateKey} from "viem/accounts"; import fs from "fs";
const env=Object.fromEntries(fs.readFileSync(new URL("../.env", import.meta.url),"utf8").trim().split("\n").map(l=>l.split(/=(.*)/s).slice(0,2)));
const J=o=>JSON.stringify(o,(k,v)=>typeof v=="bigint"?v.toString():(k==="signer"||k==="cacheSync"?undefined:v));
const USDT="0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e", REP=env.REPAYER_ADDRESS, LOAN=env.TEAM_LOAN_ADDRESS;
const client=createClient({chains:[{...CELO,provisionAlso:[]}],appCode:env.LOOPS_ATTRIBUTION_CODE,agentIdentity:false});
const signer=signerFromPrivateKey(env.RESCUE_ADMIN_PRIVATE_KEY); const wallet={address:env.RESCUE_WALLET_ADDRESS,signer};
const abi=parseAbi(["function approve(address,uint256)","function setRule(address,(address,uint96,uint96,uint128))","function repay(address,uint256)","function transfer(address,uint256)"]);
const step=process.argv[2]; const SF=new URL("../.session.json", import.meta.url);
if(step==="rule"){
  const [line,target,max]=process.argv.slice(3).map(BigInt);
  const r=await client.execute({wallet,signer,calls:[
    {to:USDT,data:encodeFunctionData({abi,functionName:"approve",args:[REP,2n**256n-1n]})},
    {to:REP,data:encodeFunctionData({abi,functionName:"setRule",args:[USDT,[LOAN,line,target,max]]})}]});
  console.log(J(r));
}
if(step==="quote"||step==="grant"){
  const pk=generatePrivateKey();
  const opts={wallet,signer,permissions:{calls:[{to:REP,signature:"repay(address,uint256)"}],spend:[{token:USDT,limit:1_100000n,period:"day"}]},expiry:Math.floor(Date.now()/1000)+14*86400,sessionSigner:signerFromPrivateKey(pk),register:true,feeToken:USDT};
  if(step==="quote"){console.log(J(await client.quoteGrantSession(opts)));process.exit(0)}
  const s=await client.grantSession(opts); console.log(J(s));
  if(s.status==="granted") fs.writeFileSync(SF,JSON.stringify({pk,s:serializeSession(s)},(k,v)=>typeof v=="bigint"?v.toString():v),{mode:0o600});
}
if(step==="rescue"){
  const {pk,s}=JSON.parse(fs.readFileSync(SF,"utf8")); const session=deserializeSession(s, signerFromPrivateKey(pk));
  const amt=BigInt(process.argv[3]);
  const r=await client.execute({session,calls:[{to:REP,data:encodeFunctionData({abi,functionName:process.argv[4]||"repay",args:process.argv[4]==="transfer"?[LOAN,amt]:[USDT,amt]})}],feeToken:USDT}).catch(e=>({error:String(e),code:e.code}));
  console.log(J(r));
}
if(step==="revoke"){
  const {pk,s}=JSON.parse(fs.readFileSync(SF,"utf8")); const session=deserializeSession(s, signerFromPrivateKey(pk));
  console.log(J(await client.revokeSession({wallet,signer,session,feeToken:USDT})));
}
