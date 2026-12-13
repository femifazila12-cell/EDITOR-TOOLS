
exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  };

  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers
    };
  }

  try {
    const params = event.queryStringParameters || {};
    const query = params.q;
    const platform = params.platform || "Alight Motion";
    const pageToken = params.pageToken;

    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          error: "API key YouTube belum dipasang di Netlify."
        })
      };
    }

    if (!query) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: "Kata kunci pencarian masih kosong."
        })
      };
    }

    const searchQuery = `${query} ${platform} preset tutorial`;

    const url = new URL(
      "https://www.googleapis.com/youtube/v3/search"
    );

    url.search = new URLSearchParams({
      part: "snippet",
      type: "video",
      maxResults: "12",
      q: searchQuery,
      key: apiKey,
      ...(pageToken ? { pageToken } : {})
    }).toString();

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({
          error: data.error?.message || "YouTube API gagal."
        })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        items: data.items || [],
        nextPageToken: data.nextPageToken || ""
      })
    };

  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Terjadi kesalahan pada server pencarian."
      })
    };
  }
};
