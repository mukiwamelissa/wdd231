export async function getTreatments(filePath = "./data/treatments.json") {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Could not load treatments (HTTP ${response.status})`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching treatments:", error);
    throw error;
  }
}