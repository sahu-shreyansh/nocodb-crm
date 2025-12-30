import Papa from "papaparse";

const GOOGLE_SHEETS_URL =
  "https://docs.google.com/spreadsheets/d/12RqaGWVpJKYuhfxd5rytKqAKVLFVEav9HjG5zGcvVI0/export?format=csv&gid=91566557";

export async function fetchSheetData() {
  try {
    const response = await fetch(GOOGLE_SHEETS_URL, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch sheet: ${response.statusText}`);
    }

    const csvText = await response.text();

    return new Promise<any[]>((resolve, reject) => {
      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          resolve(results.data as any[]);
        },
        error: (error: Error) => {
          reject(error);
        },
      });
    });
  } catch (error) {
    console.error("Error fetching sheet data:", error);
    throw error;
  }
}

