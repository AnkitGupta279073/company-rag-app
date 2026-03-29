import dotenv from "dotenv";
dotenv.config();

import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";

const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GOOGLE_API_KEY,
    model: "gemini-embedding-2-preview"
});

// Will automatically read the PINECONE_API_KEY env var
const pinecone = new PineconeClient({apiKey: process.env.PINECONE_API_KEY});
const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX);

export const vectorStore = await PineconeStore.fromExistingIndex(
      embeddings,
      {
        pineconeIndex,
        maxConcurrency: 5,
      }
);
export async function indexTheDocument(filePath) {
    
    const loader = new PDFLoader(filePath, { splitPages: false })
    const doc = await loader.load()

    const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 500, chunkOverlap: 100 })
    const texts = await splitter.splitText(doc[0].pageContent);
    
    const documents = texts.map((chunk, index) => {
        return {
            pageContent: chunk,
            metadata: doc[0].metadata
        };
    });
    await vectorStore.addDocuments(documents);
    
}
