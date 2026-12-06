import { CarCard, CustomFilter, Hero, SearchBar, ShowMore } from "@/components";
import { fuels, yearsOfProduction } from "@/constants";
import { fetchCars } from "@/utils";

interface HomeProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const getParam = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const toPositiveInt = (value: string, fallback: number) => {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export default async function Home(props: HomeProps) {
  const searchParams = await props.searchParams;
  const limit = toPositiveInt(getParam(searchParams.limit), 10);

  const allCars = await fetchCars({
    manufacturer: getParam(searchParams.manufacturer),
    year: toPositiveInt(getParam(searchParams.year), 2024),
    fuel: getParam(searchParams.fuel),
    limit,
    model: getParam(searchParams.model),
  });

  const isDataEmpty = !Array.isArray(allCars) || allCars.length < 1;

  return (
    <main className="overflow-hidden">
      <Hero />

      <div className="mt-12 padding-x padding-y max-width" id="discover">
        <div className="home__text-container">
          <h1 className="text-4xl font-extrabold">Car Catalogue</h1>
          <p>Explore the cars you might like</p>
        </div>

        <div className="home__filters">
          <SearchBar />
          <div className="home__filter-container">
            <CustomFilter title="fuel" options={fuels} />
            <CustomFilter title="year" options={yearsOfProduction} />
          </div>
        </div>

        {!isDataEmpty ? (
          <section>
            <div className="home__cars-wrapper">
              {allCars.map((car, index) => (
                <CarCard key={`${car.make}-${car.model}-${car.year}-${index}`} car={car} />
              ))}
            </div>

            <ShowMore pageNumber={limit / 10} isNext={limit > allCars.length} />
          </section>
        ) : (
          <div className="home__error-container">
            <h2 className="text-black text-xl font-bold">Oops, no result!</h2>
            <p>{!Array.isArray(allCars) ? allCars.message : "Try a different search or filter."}</p>
          </div>
        )}
      </div>
    </main>
  );
}
