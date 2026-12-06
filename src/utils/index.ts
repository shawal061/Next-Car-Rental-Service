import { CarProps, FilterProps } from "@/types";

export async function fetchCars(filters: FilterProps): Promise<CarProps[] | { message: string }> {
  const { manufacturer, year, model, limit, fuel } = filters;

  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    return { message: "RAPIDAPI_KEY is not set. Add it to .env.local." };
  }

  // Only send filters that are set: the API rejects some empty values.
  const params = new URLSearchParams();
  if (manufacturer) params.set("make", manufacturer);
  if (year) params.set("year", `${year}`);
  if (model) params.set("model", model);
  if (fuel) params.set("fuel_type", fuel);
  // `limit` is a premium-only parameter: sending it on the free plan returns HTTP 400.
  if (process.env.RAPIDAPI_PREMIUM === "true") params.set("limit", `${limit}`);

  try {
    const response = await fetch(
      `https://cars-by-api-ninjas.p.rapidapi.com/v1/cars?${params.toString()}`,
      {
        headers: {
          "x-rapidapi-key": apiKey,
          "x-rapidapi-host": "cars-by-api-ninjas.p.rapidapi.com",
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        message: result?.error || result?.message || `Request failed with status ${response.status}`,
      };
    }

    return result;
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Failed to fetch cars" };
  }
}

// Free-plan responses replace numeric fields such as city_mpg with a "premium only" string.
export const toNumber = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

export const calculateCarRent = (cityMpg: number | string, year: number) => {
  const city_mpg = toNumber(cityMpg) ?? 0;
  const basePricePerDay = 50; // Base rental price per day in dollars
  const mileageFactor = 0.1; // Additional rate per mile driven
  const ageFactor = 0.05; // Additional rate per year of vehicle age

  // Calculate additional rate based on mileage and age
  const mileageRate = city_mpg * mileageFactor;
  const ageRate = (new Date().getFullYear() - year) * ageFactor;

  // Calculate total rental rate per day
  const rentalRatePerDay = basePricePerDay + mileageRate + ageRate;

  return rentalRatePerDay.toFixed(0);
};

export const generateCarImageUrl = (car: CarProps, angle?: string) => {
  const url = new URL("https://cdn.imagin.studio/getimage");

  const { make, year, model } = car;

  url.searchParams.append("customer", "hrjavascript-mastery");
  url.searchParams.append("make", make);
  url.searchParams.append("modelFamily", model.split(" ")[0]);
  url.searchParams.append("zoomType", "fullscreen");
  url.searchParams.append("modelYear", `${year}`);
  if (angle) url.searchParams.append("angle", angle);

  return `${url}`;
};

export const updateSearchParams = (type: string, value: string) => {
  const searchParams = new URLSearchParams(window.location.search);

  if (value) {
    searchParams.set(type, value);
  } else {
    searchParams.delete(type);
  }

  const query = searchParams.toString();

  return query ? `${window.location.pathname}?${query}` : window.location.pathname;
};
