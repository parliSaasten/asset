import { NextResponse } from "next/server";
export async function GET(){return NextResponse.json({status:"ok",service:"assetflow",version:"3.3.0",timestamp:new Date().toISOString()},{headers:{"cache-control":"no-store"}});}
