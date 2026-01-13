interface HeadCell {
    disablePadding: boolean
    id: keyof Data
    label: string
    numeric: boolean
}

export interface Data {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    created_at: string;
    last_sign_in_at: string;
    email_confirmed_at: string;
    role: string;
}

export const headCells: readonly HeadCell[] = [
    {
        id: 'id',
        numeric: false,
        disablePadding: false,
        label: 'No',
    },
    {
        id: 'id',
        numeric: false,
        disablePadding: false,
        label: 'Name',
    },
    {
        id: 'email',
        numeric: false,
        disablePadding: false,
        label: 'Email',
    },
    {
        id: 'phone',
        numeric: false,
        disablePadding: false,
        label: 'Phone',
    },
    {
        id: 'role',
        numeric: false,
        disablePadding: false,
        label: 'Role',
    },
    {
        id: 'email_confirmed_at',
        numeric: false,
        disablePadding: false,
        label: 'Email Confirmed',
    },
    {
        id: 'created_at',
        numeric: false,
        disablePadding: false,
        label: 'Created At',
    },
    {
        id: 'last_sign_in_at',
        numeric: false,
        disablePadding: false,
        label: 'Last Sign In',
    },
    {
        id: 'id',
        numeric: false,
        disablePadding: false,
        label: 'Actions',
    },
]