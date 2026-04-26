import { NextRequest, NextResponse } from "next/server";

import { API_KEY } from "./config";

import { createDeepSeek } from "@ai-sdk/deepseek";

import { streamText, convertToModelMessages } from "ai";

const deepseek = createDeepSeek({ apiKey: API_KEY})

export async function POST(req: NextRequest){

    const { messages } = await req.json()

    const result = streamText({
        model: deepseek('deepseek-chat'),
        messages: await convertToModelMessages(messages),
        system: "你是一个比较幽默的很厉害的程序员，同时也具有心理分析能力"
    })

    return result.toUIMessageStreamResponse()
}