import readline from "node:readline/promises";
import Groq from "groq-sdk";
import dotenv from "dotenv";
import { vectorStore } from "./prepare.js";
dotenv.config();


const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });


export async function chat(){
    
    const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
   });

   while(true){
    const question = await rl.question("Enter your question: ");

    if(question === "exit"){
        console.log("👋 Goodbye!");
        break;
    }
    
    //retreval
    const relevantChunks = await vectorStore.similaritySearch(question,3);
    const context = relevantChunks.map(chunk => chunk.pageContent).join("\n\n");
    
    const SYSTEM_PROMT = 'You are assistant for question-answering task.Use the following relevant pieces of context to answer the question. If you dont know the answer, just say "I dont know".';
    
    const userQuery = `Question: ${question}
    Relevant Context: ${context}
    Answes:`;
    
    const chatCompletion = await getGroqChatCompletion(SYSTEM_PROMT, userQuery);
    console.log(`Assistant: ${chatCompletion.choices[0]?.message?.content || ""}`);
   }

  rl.close();
}

export async function getGroqChatCompletion(systemPrompt, userQuery) {
  return groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userQuery,
      },
    ],
    model: 'llama-3.3-70b-versatile',
  });
}

chat();