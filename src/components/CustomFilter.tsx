"use client";

import { useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { CustomFilterProps, OptionProps } from '@/types';
import { Listbox } from '@headlessui/react';
import { updateSearchParams } from '@/utils';

const CustomFilter = ({ title, options }: CustomFilterProps) => {
  const router = useRouter();

  const searchParams = useSearchParams();
  const current = searchParams.get(title) ?? '';

  const [selected, setSelected] = useState<OptionProps>(
    options.find((option) => option.value.toLowerCase() === current.toLowerCase()) ?? options[0]
  );

  const handleUpdateParams = (option: OptionProps) => {
    const newPathName = updateSearchParams(title, option.value.toLowerCase());

    router.push(newPathName, { scroll: false });
  };

  return (
    <div className='w-fit'>
      <Listbox
        value={selected}
        onChange={(option: OptionProps) => { setSelected(option); handleUpdateParams(option); }}
      >
        <div className='relative w-fit z-10'>
          <Listbox.Button className="custom-filter__btn">
            <span className='block truncate'>{selected.title}</span>
            <Image 
            src="/chevron-up-down.svg"
            alt="chevron-up-down"
            width={20}
            height={20}
            className='ml-4 object-contain'
            />
          </Listbox.Button>

          <Listbox.Options
            transition
            className="custom-filter__options transition ease-in duration-100 data-[closed]:opacity-0"
          >
              {options.map((option) => (
                <Listbox.Option
                  key={option.title}
                  value={option}
                  className={({ active }) => `relative cursor-default select-none py-2 px-4 ${active? 'bg-primary-blue text-white': 'text-gray-900'}`}
                >
                  {({ selected }) => (
                    <span className={`block truncate ${selected? 'font-medium': 'font-normal'}`}>
                      {option.title}
                    </span>
                  )}
                </Listbox.Option>
              ))}
          </Listbox.Options>
        </div>
      </Listbox>
    </div>
  )
}

export default CustomFilter