// Types
export interface RowData {
    id: string;
    formatted_address: string;
    street_address: string;
    state: string;
    city: string;
    zip: string;
    county: string;
    status: 'true' | 'false';
    modified: number;
}

export interface LocationOption {
    value: string;
    label: string;
}

export type RequestId = string | number | null;