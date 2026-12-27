
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.CJ_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "CJ_API_KEY is not configured"
    });
  }

  try {
    const tokenResponse = await fetch(
      "https://developers.cjdropshipping.com/api2.0/v1/authentication/getAccessToken",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey })
      }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || tokenData.code !== 200) {
      return res.status(502).json({
        error: "CJ authentication failed"
      });
    }

    const country = String(req.query.country || "").toUpperCase();
    const keyword = String(req.query.keyword || "").slice(0, 100);

    const params = new URLSearchParams({
      page: "1",
      size: "20"
    });

    if (/^[A-Z]{2}$/.test(country)) {
      params.set("countryCode", country);
    }

    if (keyword) {
      params.set("keyWord", keyword);
    }

    const productResponse = await fetch(
      "https://developers.cjdropshipping.com/api2.0/v1/product/listV2?" + params,
      {
        headers: {
          "CJ-Access-Token": tokenData.data.accessToken
        }
      }
    );

    const productData = await productResponse.json();

    if (!productResponse.ok || productData.code !== 200) {
      return res.status(502).json({
        error: "Could not retrieve CJ products"
      });
    }

    return res.status(200).json({
      success: true,
      products: productData.data
    });

  } catch (error) {
    return res.status(500).json({
      error: "CJ connection error"
    });
  }
}
