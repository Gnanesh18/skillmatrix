import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI('AIzaSyBbDXsTTjq18ikX51UrFm48GMHx6wY_r0o');

async function listModels() {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyBbDXsTTjq18ikX51UrFm48GMHx6wY_r0o`);
    const data = await response.json();
    console.log(JSON.stringify(data.models.map(m => m.name), null, 2));
  } catch (error) {
    console.error(error);
  }
}

listModels();
