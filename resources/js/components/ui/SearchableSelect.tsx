
import Select from 'react-select';
import { useMemo } from 'react';
import type { StylesConfig } from 'react-select';

type SearchableSelectProps<T> = {
    id: string;
    options: T[];
    value: string;
    onValueChange: (value: string) => void;
    getOptionValue: (option: T) => string;
    getOptionLabel: (option: T) => string;
    getOptionKeywords?: (option: T) => string[];
    getOptionDescription?: (option: T) => string | null | undefined;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
    noOptionsMessage?: string;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    clearable?: boolean;
    className?: string;
    maxResults?: number;
};

type SelectOption<T> = {
    value: string;
    label: string;
    keywords: string;
    description: string;
    original: T;
};

export default function SearchableSelect<T>({
    id,
    options,
    value,
    onValueChange,
    getOptionValue,
    getOptionLabel,
    getOptionKeywords,
    getOptionDescription,
    placeholder = 'Seleccione una opción',
    searchPlaceholder = 'Buscar...',
    emptyMessage = 'No se encontraron resultados.',
    noOptionsMessage = 'No hay opciones disponibles.',
    disabled = false,
    required = false,
    invalid = false,
    clearable = false,
    className = '',
}: SearchableSelectProps<T>) {

    const normalizar = (texto: string) =>
        texto
            .toLocaleLowerCase('es')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();

    // Preparar todas las opciones recibidas desde Laravel.
    const selectOptions = useMemo<SelectOption<T>[]>(
        () =>
            options.map((option) => {
                const label = getOptionLabel(option);
                const description =
                    getOptionDescription?.(option) ?? '';

                const keywords =
                    getOptionKeywords?.(option) ?? [];

                return {
                    value: getOptionValue(option),
                    label,
                    description,
                    keywords: normalizar(
                        [
                            label,
                            description,
                            ...keywords,
                        ]
                            .filter(Boolean)
                            .join(' '),
                    ),
                    original: option,
                };
            }),
        [
            options,
            getOptionValue,
            getOptionLabel,
            getOptionKeywords,
            getOptionDescription,
        ],
    );

    // Recuperar el elemento seleccionado.
    const selectedOption =
        selectOptions.find((option) => option.value === value) ?? null;

    // Buscar en todos los campos configurados.
    const filtrarOpciones = (
        candidate: { data: SelectOption<T> },
        input: string,
    ) => {
        const termino = normalizar(input);

        if (!termino) return true;

        return candidate.data.keywords.includes(termino);
    };

    // Diseño institucional.
    const customStyles: StylesConfig<SelectOption<T>, false> = {
        control: (base, state) => ({
            ...base,
            minHeight: '40px',
            height: '40px',
            borderRadius: '8px',
            borderColor: invalid
                ? '#ef4444'
                : state.isFocused
                    ? '#059669'
                    : '#cbd5e1',
            boxShadow: state.isFocused
                ? invalid
                    ? '0 0 0 2px rgba(239,68,68,0.10)'
                    : '0 0 0 2px rgba(5,150,105,0.12)'
                : 'none',
            backgroundColor: disabled ? '#f1f5f9' : '#ffffff',
            cursor: disabled ? 'not-allowed' : 'pointer',
            transition: 'all 150ms ease',
            '&:hover': {
                borderColor: invalid ? '#ef4444' : '#94a3b8',
            },
        }),

        valueContainer: (base) => ({
            ...base,
            padding: '0 10px',
            gap: '4px',
        }),

        input: (base) => ({
            ...base,
            color: '#334155',
            fontSize: '13px',
            margin: 0,
            padding: 0,
        }),

        placeholder: (base) => ({
            ...base,
            color: '#94a3b8',
            fontSize: '13px',
        }),

        singleValue: (base) => ({
            ...base,
            color: '#334155',
            fontSize: '13px',
            fontWeight: 500,
        }),

        indicatorsContainer: (base) => ({
            ...base,
            height: '38px',
        }),

        dropdownIndicator: (base, state) => ({
            ...base,
            padding: '0 9px',
            color: state.isFocused ? '#059669' : '#64748b',
            transition: 'color 150ms ease',
            '&:hover': {
                color: '#047857',
            },
        }),

        clearIndicator: (base) => ({
            ...base,
            padding: '0 5px',
            color: '#94a3b8',
            '&:hover': {
                color: '#dc2626',
            },
        }),

        indicatorSeparator: () => ({
            display: 'none',
        }),

        menu: (base) => ({
            ...base,
            marginTop: '5px',
            borderRadius: '10px',
            overflow: 'hidden',
            border: '1px solid #e2e8f0',
            boxShadow: '0 12px 30px rgba(15,23,42,0.12)',
            zIndex: 100,
            backgroundColor: '#ffffff',
        }),

        menuList: (base) => ({
            ...base,
            maxHeight: '240px',
            padding: '5px',
            overflowY: 'auto',
            overscrollBehavior: 'contain',
        }),

        option: (base, state) => ({
            ...base,
            padding: '9px 11px',
            borderRadius: '7px',
            marginBottom: '2px',
            cursor: 'pointer',
            fontSize: '13px',
            backgroundColor: state.isSelected
                ? '#ecfdf5'
                : state.isFocused
                    ? '#f1f5f9'
                    : '#ffffff',
            color: state.isSelected ? '#047857' : '#334155',
            fontWeight: state.isSelected ? 600 : 400,
            transition: 'background-color 120ms ease',
            '&:active': {
                backgroundColor: '#d1fae5',
            },
        }),

        noOptionsMessage: (base) => ({
            ...base,
            padding: '18px 10px',
            fontSize: '13px',
            color: '#94a3b8',
        }),

        loadingMessage: (base) => ({
            ...base,
            fontSize: '13px',
            color: '#64748b',
        }),
    };

    return (
        <div className={`w-full ${className}`}>
            <Select<SelectOption<T>, false>
                inputId={id}
                instanceId={id}
                options={selectOptions}
                value={selectedOption}
                onChange={(selected) =>
                    onValueChange(selected?.value ?? '')
                }
                getOptionValue={(option) => option.value}
                getOptionLabel={(option) => option.label}
                filterOption={filtrarOpciones}
                formatOptionLabel={(option, meta) => (
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate">
                            {option.label}
                        </span>

                        {meta.context === 'menu' &&
                            option.description && (
                                <span className="truncate text-xs text-slate-400">
                                    {option.description}
                                </span>
                            )}
                    </div>
                )}
                styles={customStyles}
                placeholder={placeholder}
                noOptionsMessage={({ inputValue }) =>
                    inputValue ? emptyMessage : noOptionsMessage
                }
                isSearchable
                isClearable={clearable}
                isDisabled={disabled}
                isLoading={false}
                required={required}
                aria-invalid={invalid}
                menuPlacement="auto"
                menuShouldScrollIntoView
                closeMenuOnSelect
                hideSelectedOptions={false}
                backspaceRemovesValue
                tabSelectsValue={false}
                className="w-full"
                classNamePrefix="institutional-select"
                loadingMessage={() => 'Cargando opciones...'}
                openMenuOnFocus={false}
                openMenuOnClick
                blurInputOnSelect
                components={{
                    IndicatorSeparator: () => null,
                }}
            />
        </div>
    );
}
