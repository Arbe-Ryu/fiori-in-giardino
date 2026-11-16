/// <reference types="@cloudflare/workers-types" />

export const onRequest: PagesFunction = async (context) => {
  if (context.request.method !== "GET") {
    return new Response(null, { status: 405, headers: { allow: "GET", "cache-control": "no-store" } });
  }

  const country = context.request.cf?.country;
  return new Response(JSON.stringify({ country: typeof country === "string" ? country : null }), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
};
