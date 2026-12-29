const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const TATODESK_API_KEY = "04717fac-95e0-45cc-856d-57a67abd8a41";
const TATODESK_APP_ID = "c36a03c9-2122-4381-975c-b479b4a1da0e";
const TATODESK_TEMPLATE_ID = "76864409-b6de-4a3e-a2ad-27f97f4f9a0a";
const TATODESK_API_URL = "https://api.tatodesk.com/dl/v1/whatsapp/messages";

function jsonOk(payload: Record<string, unknown> = {}) {
  return new Response(JSON.stringify({ ok: true, ...payload }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function jsonFail(error: string, status = 200) {
  return new Response(JSON.stringify({ ok: false, error }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonFail("Método não permitido.", 405);
  }

  try {
    const { phone, vaga } = await req.json();

    if (!phone || !vaga) {
      return jsonFail("Campos obrigatórios ausentes: phone, vaga.");
    }

    const digits = String(phone).replace(/\D/g, "");
    const fullPhone = digits.startsWith("55") ? digits : `55${digits}`;

    const tataRes = await fetch(TATODESK_API_URL, {
      method: "POST",
      headers: {
        "TATODESK-API-KEY": TATODESK_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        appID: TATODESK_APP_ID,
        templateID: TATODESK_TEMPLATE_ID,
        whatsapp: {
          type: "template",
          to: fullPhone,
          templatePayload: {
            body: {
              params: [{ type: "TEXT", text: String(vaga) }],
            },
          },
        },
      }),
    });

    const data = await tataRes.json();

    if (!tataRes.ok || data?.error) {
      const msg = data?.error?.message || data?.message || "Erro ao enviar WhatsApp via Tatodesk.";
      console.error("[send-whatsapp] Tatodesk error", { status: tataRes.status, data });
      return jsonFail(msg);
    }

    return jsonOk({ tatodesk: data });
  } catch (err: any) {
    console.error("[send-whatsapp] unexpected error", err);
    return jsonFail(err?.message || "Erro interno.");
  }
});
