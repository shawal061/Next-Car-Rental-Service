"use client";

import { useState } from "react";
import Image from "next/image";
import { Combobox } from "@headlessui/react";
import { SearchManufacturerProps } from "@/types";
import { manufacturers } from "@/constants";

const SearchManufacturer = ({ manufacturer, setManufacturer }: SearchManufacturerProps) => {
  const [query, setQuery] = useState("");

  const filteredManufacturers =
    query === ""
      ? manufacturers
      : manufacturers.filter((item) =>
          item
            .toLowerCase()
            .replace(/\s+/g, "")
            .includes(query.toLowerCase().replace(/\s+/g, ""))
        );

  return (
    <div className="search-manufacturer">
      <Combobox
        value={manufacturer}
        onChange={(value: string | null) => setManufacturer(value ?? "")}
        onClose={() => setQuery("")}
      >
        <div className="relative w-full">
          <Combobox.Button className="absolute top-[14px]">
            <Image src="/car-logo.svg" width={20} height={20} className="ml-4" alt="Car Logo" />
          </Combobox.Button>

          <Combobox.Input
            className="search-manufacturer__input"
            placeholder="Volkswagen"
            displayValue={(manufacturer: string) => manufacturer}
            onChange={(e) => setQuery(e.target.value)}
          />

          <Combobox.Options
            transition
            className="search-manufacturer__options transition ease-in duration-100 data-[closed]:opacity-0"
          >
              {filteredManufacturers.length === 0 && query !== "" ? (
                <Combobox.Option value={query} className="search-manufacturer__option">
                  Create &quot;{query}&quot;
                </Combobox.Option>
              ) : (
                filteredManufacturers.map((item) => (
                  <Combobox.Option
                    key={item}
                    className={({ active }) =>
                      `relative search-manufacturer__option ${
                        active ? "bg-primary-blue text-white" : "text-gray-900"
                      }`
                    }
                    value={item}
                  >
                    {({ selected }) => (
                      <span className={`block truncate ${selected ? "font-medium" : "font-normal"}`}>
                        {item}
                      </span>
                    )}
                  </Combobox.Option>
                ))
              )}
          </Combobox.Options>
        </div>
      </Combobox>
    </div>
  );
};

export default SearchManufacturer;
