import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface IngredientInput {
  name: string;
  totalPurchasePrice: number;
  costPerCup: number;
}

interface PricingAdviceRequest {
  drinkName: string;
  cupSize: string;
  ingredients: IngredientInput[];
  totalHppPerCup: number;
  targetMarginPercent: number;
  currentSellingPrice: number;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY belum dikonfigurasi. Silakan periksa panel Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/ai/pricing-advice", async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<PricingAdviceRequest>;
      const drinkName =
        typeof body.drinkName === "string" && body.drinkName.trim()
          ? body.drinkName.trim()
          : "Minuman Kopi";
      const cupSize =
        typeof body.cupSize === "string" && body.cupSize.trim()
          ? body.cupSize.trim()
          : "14 oz (350 ml)";
      const ingredients = Array.isArray(body.ingredients) ? body.ingredients : [];
      const totalHppPerCup = Number(body.totalHppPerCup);
      const targetMarginPercent = Number(body.targetMarginPercent) || 60;
      const currentSellingPrice = Number(body.currentSellingPrice) || 0;

      if (ingredients.length === 0 || !Number.isFinite(totalHppPerCup) || totalHppPerCup <= 0) {
        res.status(400).json({
          error:
            "Tambahkan minimal satu bahan baku dengan biaya takaran per gelas lebih dari Rp 0 sebelum meminta saran AI.",
        });
        return;
      }

      const ingredientSummary = ingredients
        .map(
          (item, index) =>
            `${index + 1}. ${item.name} — Harga beli total: Rp ${Math.round(
              Number(item.totalPurchasePrice) || 0
            ).toLocaleString("id-ID")}, Biaya takaran/gelas: Rp ${Math.round(
              Number(item.costPerCup) || 0
            ).toLocaleString("id-ID")}`
        )
        .join("\n");

      const prompt = `Analisis HPP (Harga Pokok Produksi) minuman kopi berikut untuk pasar kedai kopi / UMKM minuman di Indonesia:

Nama Menu: ${drinkName}
Ukuran Gelas: ${cupSize}
Total Modal (HPP) per Gelas: Rp ${Math.round(totalHppPerCup).toLocaleString("id-ID")}
Target Margin Kotor Diinginkan: ${targetMarginPercent}%
Harga Jual Simulasi Saat Ini: ${
        currentSellingPrice > 0
          ? `Rp ${Math.round(currentSellingPrice).toLocaleString("id-ID")}`
          : "Belum ditentukan"
      }

Rincian Bahan Baku:
${ingredientSummary}

Berikan rekomendasi harga jual ideal per gelas (bulatkan ke kelipatan Rp 500 atau Rp 1.000 yang psikologis dan kompetitif di pasar Indonesia), rentang harga aman (min dan max), estimasi margin kotor (%), alasan singkat penetapan harga (perhatikan rasio food cost ideal 25%-35% dan biaya overhead/operasional kedai kopi), serta tepat 2 ide promo singkat yang kreatif, praktis dijalankan, dan tetap menjaga keuntungan (sertakan estimasi margin setelah promo). Gunakan Bahasa Indonesia yang natural dan profesional.`;

      const ai = getGeminiClient();

      const callGeminiWithRetry = async (maxAttempts = 3) => {
        let lastError: unknown;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          try {
            return await ai.models.generateContent({
              model: "gemini-4-hydrogen",
              contents: prompt,
              config: {
                systemInstruction:
                  "Kamu adalah konsultan bisnis F&B dan spesialis menu engineering kedai kopi di Indonesia. Jawab selalu dalam Bahasa Indonesia yang ringkas, berbasis angka nyata dari HPP yang diberikan, dan sesuai skema JSON.",
                responseMimeType: "application/json",
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    recommendedPrice: {
                      type: Type.INTEGER,
                      description:
                        "Harga jual ideal yang direkomendasikan per gelas dalam Rupiah (kelipatan 500 atau 1000).",
                    },
                    minSafePrice: {
                      type: Type.INTEGER,
                      description: "Batas bawah harga jual aman dalam Rupiah.",
                    },
                    maxCompetitivePrice: {
                      type: Type.INTEGER,
                      description:
                        "Batas atas harga jual kompetitif dalam Rupiah.",
                    },
                    estimatedGrossMarginPercent: {
                      type: Type.NUMBER,
                      description:
                        "Persentase margin kotor dari harga rekomendasi ((harga - hpp) / harga * 100), 1 angka desimal.",
                    },
                    pricingRationale: {
                      type: Type.STRING,
                      description:
                        "Penjelasan singkat 2-3 kalimat mengenai alasan harga tersebut ideal, termasuk pertimbangan food cost dan daya beli.",
                    },
                    promos: {
                      type: Type.ARRAY,
                      description:
                        "Tepat 2 ide promo singkat yang menjaga profitabilitas.",
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: {
                            type: Type.STRING,
                            description:
                              "Judul promo singkat dan menarik (maks 6 kata).",
                          },
                          description: {
                            type: Type.STRING,
                            description:
                              "Mekanisme promo 1-2 kalimat yang jelas dan praktis untuk kedai kopi.",
                          },
                          marginImpact: {
                            type: Type.STRING,
                            description:
                              "Estimasi laba atau margin bersih per transaksi setelah promo.",
                          },
                        },
                        required: ["title", "description", "marginImpact"],
                      },
                    },
                  },
                  required: [
                    "recommendedPrice",
                    "minSafePrice",
                    "maxCompetitivePrice",
                    "estimatedGrossMarginPercent",
                    "pricingRationale",
                    "promos",
                  ],
                },
              },
            });
          } catch (err: unknown) {
            lastError = err;
            const msg = err instanceof Error ? err.message : String(err);
            const isTransient =
              msg.includes("503") ||
              msg.includes("UNAVAILABLE") ||
              msg.includes("ECONNRESET") ||
              msg.includes("ETIMEDOUT");
            if (!isTransient || attempt === maxAttempts) {
              throw err;
            }
            const delayMs = 700 * Math.pow(2, attempt - 1);
            await new Promise((resolve) => setTimeout(resolve, delayMs));
          }
        }
        throw lastError;
      };

      const response = await callGeminiWithRetry();

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        throw new Error("Respons AI kosong. Silakan coba lagi.");
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error: unknown) {
      console.error("Gemini pricing advice error:", error);
      const rawMessage =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat meminta saran dari Gemini.";

      let friendlyMessage = rawMessage;
      if (rawMessage.includes("503") || rawMessage.includes("UNAVAILABLE")) {
        friendlyMessage =
          "Layanan Gemini sedang mengalami lonjakan permintaan sementara (503). Silakan klik Coba Lagi dalam beberapa detik.";
      } else if (
        rawMessage.includes("API_KEY_INVALID") ||
        rawMessage.includes("PERMISSION_DENIED") ||
        rawMessage.includes("403")
      ) {
        friendlyMessage =
          "API key Gemini tidak valid atau belum memiliki izin. Periksa kunci Anda di panel Settings > Secrets.";
      } else if (
        rawMessage.includes("RESOURCE_EXHAUSTED") ||
        rawMessage.includes("429")
      ) {
        friendlyMessage =
          "Kuota permintaan Gemini sedang penuh (429). Silakan tunggu sebentar sebelum mencoba lagi.";
      }

      const status =
        rawMessage.includes("GEMINI_API_KEY") || rawMessage.includes("API_KEY")
          ? 500
          : 502;
      res.status(status).json({ error: friendlyMessage });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server SeduhHPP berjalan di http://localhost:3000`); 
  });
}

startServer();
