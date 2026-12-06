import { MouseEventHandler } from "react";

export interface CustomButtonProps {
    title: string;
    containerStyles?: string;
    handleClick?: MouseEventHandler<HTMLButtonElement>;
    btnType?: "button" | "submit";
    textStyles?: string;
    rightIcon?: string;
    isDisabled?: boolean;
}

export interface SearchManufacturerProps {
    manufacturer: string;
    setManufacturer: (manufacturer: string) => void;
}

// Numeric fields come back as strings ("for premium subscribers only") on the free plan.
export interface CarProps {
    city_mpg: number | string;
    class: string;
    combination_mpg: number | string;
    cylinders?: number;
    displacement?: number;
    drive: string;
    fuel_type: string;
    highway_mpg: number | string;
    make: string;
    model: string;
    transmission: string;
    year: number;
    image_url?: string;
}

export interface FilterProps {
    manufacturer: string;
    year: number;
    fuel: string;
    limit: number;
    model: string;
}

export interface OptionProps {
    title: string;
    value: string;
}

export interface CustomFilterProps {
    title: string;
    options: OptionProps[];
}

export interface ShowMoreProps {
    pageNumber: number;
    isNext: boolean;
}