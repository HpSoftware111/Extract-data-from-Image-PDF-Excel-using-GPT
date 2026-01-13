export interface Data {
  id: number,
  name: string,
  permissions: string,
}

export interface HeadCell {
  disablePadding: boolean
  id: keyof Data
  label: string
  numeric: boolean
}

