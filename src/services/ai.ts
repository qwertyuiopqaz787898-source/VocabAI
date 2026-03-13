import { GoogleGenAI, Type, Modality } from "@google/genai";
import { db } from "../firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

// Lazy initialize the Gemini API client
let aiClient: GoogleGenAI | null = null;

function getAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

export async function generateStory(words: string[]) {
  const ai = getAI();
  const prompt = `
    أنت مدرس لغة إنجليزية مصري خفيف الظل، بتشرح لطلاب ثانوية عامة.
    قم بتأليف قصة قصيرة جداً ومضحكة بالعامية المصرية، وادمج فيها الكلمات الإنجليزية التالية بشكل طبيعي داخل السياق العربي:
    ${words.join(", ")}

    يجب أن تكون القصة مرتبطة بحياة الطالب (مذاكرة، امتحانات، خروجات، عيلة، صحاب).
    
    قم بإرجاع النتيجة بصيغة JSON تحتوي على:
    1. story: نص القصة.
    2. vocabulary: مصفوفة تحتوي على كل كلمة إنجليزية، معناها بالعربي، ومثال إنجليزي يوضح معناها.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          story: { type: Type.STRING },
          vocabulary: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                meaning: { type: Type.STRING },
                example: { type: Type.STRING },
              },
              required: ["word", "meaning", "example"],
            },
          },
        },
        required: ["story", "vocabulary"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateWordImage(word: string, meaning: string) {
  const wordLower = word.toLowerCase();
  const imageDocRef = doc(db, "mentalImages", wordLower);

  // 1. Check Firestore for existing image
  const docSnap = await getDoc(imageDocRef);
  if (docSnap.exists()) {
    return docSnap.data().imageUrl;
  }

  // 2. If not exists, generate it
  const ai = getAI();
  const prompt = `A funny, expressive, cartoon-style illustration representing the concept of the English word "${word}" (meaning: ${meaning}) in a relatable way for a high school student. Clear, vibrant colors.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: prompt,
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        
        // 3. Save to Firestore
        await setDoc(imageDocRef, {
          word: wordLower,
          meaning,
          imageUrl,
          createdAt: serverTimestamp()
        });
        
        return imageUrl;
      }
    }
  } catch (error) {
    console.error("Error generating image for", word, error);
  }
  return null;
}

export async function generateStoryAudio(storyText: string) {
  const textLower = storyText.toLowerCase().trim();
  
  // Create a safe document ID using SHA-256 hash
  const hashText = async (str: string) => {
    const msgBuffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  let docId = 'default';
  try {
    docId = await hashText(textLower);
  } catch (e) {
    docId = textLower.replace(/[^a-z0-9]/g, '_').substring(0, 100);
  }

  // Use a different collection or prefix for story audio to avoid conflicts with Puck voice
  const audioDocRef = doc(db, "pregeneratedStoryAudio", docId);

  // 1. Check Firestore cache
  try {
    const docSnap = await getDoc(audioDocRef);
    if (docSnap.exists()) {
      return docSnap.data().audioUrl;
    }
  } catch (e) {
    console.warn("Firestore read error for story audio cache", e);
  }

  // 2. Generate using AI
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: storyText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Zephyr" },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioUrl = `data:audio/wav;base64,${base64Audio}`;
      
      // 3. Save to Firestore cache
      try {
        await setDoc(audioDocRef, {
          text: textLower,
          audioUrl,
          createdAt: serverTimestamp()
        });
      } catch (e) {
        console.warn("Firestore write error for story audio cache", e);
      }
      
      return audioUrl;
    }
  } catch (error) {
    console.error("Error generating audio", error);
  }
  return null;
}

export async function getWordDetails(word: string, context: string) {
  const ai = getAI();
  const prompt = `
    أنت قاموس إنجليزي-عربي لطلاب ثانوية عامة.
    الكلمة: "${word}"
    السياق الذي ظهرت فيه: "${context}"

    قم بإرجاع النتيجة بصيغة JSON يحتوي على:
    1. arabicMeaning: معنى الكلمة بالعربي في هذا السياق.
    2. englishDefinition: وصف/تعريف الكلمة بالإنجليزية.
    3. arabicDefinition: ترجمة الوصف/التعريف للعربية.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          arabicMeaning: { type: Type.STRING },
          englishDefinition: { type: Type.STRING },
          arabicDefinition: { type: Type.STRING },
        },
        required: ["arabicMeaning", "englishDefinition", "arabicDefinition"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateTTS(text: string) {
  const textLower = text.toLowerCase().trim();
  
  // Create a safe document ID using SHA-256 hash
  const hashText = async (str: string) => {
    const msgBuffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  let docId = 'default';
  try {
    docId = await hashText(textLower);
  } catch (e) {
    docId = textLower.replace(/[^a-z0-9]/g, '_').substring(0, 100);
  }

  const audioDocRef = doc(db, "pregeneratedAudio", docId);

  // 1. Check Firestore cache
  try {
    const docSnap = await getDoc(audioDocRef);
    if (docSnap.exists()) {
      return docSnap.data().audioUrl;
    }
  } catch (e) {
    console.warn("Firestore read error for audio cache", e);
  }

  // 2. Generate using AI
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Puck' },
          },
        },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioUrl = `data:audio/wav;base64,${base64Audio}`;
      
      // 3. Save to Firestore cache
      try {
        await setDoc(audioDocRef, {
          text: textLower,
          audioUrl,
          createdAt: serverTimestamp()
        });
      } catch (e) {
        console.warn("Firestore write error for audio cache", e);
      }
      
      return audioUrl;
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
  return null;
}

export async function extractPassageVocabulary(passageText: string) {
  const ai = getAI();
  const prompt = `
    أنت مدرس لغة إنجليزية خبير.
    اقرأ القطعة التالية واستخرج منها أهم 5 إلى 8 كلمات صعبة أو جديدة على طلاب الثانوية العامة.
    القطعة: "${passageText}"

    قم بإرجاع النتيجة بصيغة JSON تحتوي على مصفوفة "vocabulary"، كل عنصر يحتوي على:
    1. word: الكلمة بالإنجليزية.
    2. meaning: معناها الدقيق بالعربية حسب سياق القطعة.
    3. example: جملة مثال بالإنجليزية توضح المعنى.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                  example: { type: Type.STRING },
                },
                required: ["word", "meaning", "example"],
              },
            },
          },
          required: ["vocabulary"],
        },
      },
    });
    return JSON.parse(response.text || "{}").vocabulary || [];
  } catch (error) {
    console.error("Error extracting vocabulary:", error);
    return [];
  }
}

export async function getWordContexts(word: string) {
  const ai = getAI();
  const prompt = `
    Provide exactly 3 different, natural English sentences using the word "${word}".
    The sentences should be suitable for a high school student.
    Return JSON format: { "sentences": ["sentence 1", "sentence 2", "sentence 3"] }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentences: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["sentences"]
        }
      }
    });
    const data = JSON.parse(response.text || "{}");
    return data.sentences || [];
  } catch (error) {
    console.error("Contexts Error:", error);
    return [];
  }
}

export async function getQuestionExplanation(passage: string, question: string, options: string[], correctAnswer: string) {
  const ai = getAI();
  const prompt = `
    أنت مدرس لغة إنجليزية خبير في امتحانات الثانوية العامة المصرية.
    القطعة: "${passage}"
    السؤال: "${question}"
    الاختيارات: ${options.join(", ")}
    الإجابة الصحيحة: "${correctAnswer}"

    اشرح للطالب بالعامية المصرية ليه دي الإجابة الصحيحة وليه الاختيارات التانية غلط، وخليك مشجع ومبسط في شرحك.
    
    قم بإرجاع النتيجة بصيغة JSON تحتوي على:
    1. explanation: نص الشرح بالعامية المصرية.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanation: { type: Type.STRING },
        },
        required: ["explanation"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateTrickySynonyms(words: string) {
  const ai = getAI();
  const prompt = `
    أنت مدرس لغة إنجليزية خبير في امتحانات الثانوية العامة المصرية.
    اشرح الفرق بين الكلمات المربكة التالية بالعامية المصرية المبسطة:
    ${words}

    قم بإرجاع النتيجة بصيغة JSON تحتوي على:
    1. explanation: شرح عام للفرق بينهم.
    2. words: مصفوفة لكل كلمة، معناها، واستخدامها.
    3. quiz: سؤال اختياري (MCQ) على نمط امتحانات الثانوية العامة لاختبار فهم الطالب للفرق بينهم.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanation: { type: Type.STRING },
          words: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                meaning: { type: Type.STRING },
                usage: { type: Type.STRING },
              },
              required: ["word", "meaning", "usage"],
            },
          },
          quiz: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
            },
            required: ["question", "options", "correctAnswer", "explanation"],
          },
        },
        required: ["explanation", "words", "quiz"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}
