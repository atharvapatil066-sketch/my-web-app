import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { prompt } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    if (!prompt || !prompt.trim()) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // 1. Fetch models enabled for this API key
    const listRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    );
    const listData = await listRes.json();

    if (!listRes.ok) {
      console.error("Model list error:", listData);
      return NextResponse.json(
        { error: listData.error?.message || "Invalid GEMINI_API_KEY" },
        { status: listRes.status }
      );
    }

    // 2. Keep ONLY standard text-chat Gemini models (exclude audio, tts, image, vision, embedding)
    const textModels = (listData.models || []).filter((m) => {
      const name = m.name.toLowerCase();
      return (
        m.supportedGenerationMethods?.includes("generateContent") &&
        name.includes("gemini") &&
        !name.includes("audio") &&
        !name.includes("tts") &&
        !name.includes("image") &&
        !name.includes("robotics") &&
        !name.includes("computer-use") &&
        !name.includes("embedding")
      );
    });

    const chosen =
      textModels.find((m) => m.name.includes("flash")) ||
      textModels.find((m) => m.name.includes("pro")) ||
      textModels[0];

    if (!chosen) {
      return NextResponse.json(
        { error: "No standard text Gemini model found for this API key." },
        { status: 404 }
      );
    }

    console.log("Using Gemini model:", chosen.name);

    // 3. Generate text reply
    const genRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/${chosen.name}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "You are Campus++ AI, a helpful, concise academic and campus assistant built into the Campus++ student portal. Help students with subject concepts, exam preparation, attendance calculations, project ideas, and campus productivity in clear, practical steps.",
              },
            ],
          },
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const genData = await genRes.json();

    if (!genRes.ok) {
      console.error("Generate error:", genData);
      return NextResponse.json(
        { error: genData.error?.message || "Gemini generation failed" },
        { status: genRes.status }
      );
    }

    const reply =
      genData.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response generated.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Gemini API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to get response from Campus++ AI." },
      { status: 500 }
    );
  }
}
