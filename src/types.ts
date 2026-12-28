export interface Voter {
  serial_no: string;
  name: string;
  voter_no: string;
  father_name: string;
  mother_name: string;
  date_of_birth: string;
  address: string;
  occupation: string;
  gender: string;
  area_code: string;
  area_name: string;
  raw_text: string;
}

export interface SearchCriteria {
  name: string;
  father_name: string;
  mother_name: string;
  date_of_birth: string;
  voter_no: string;
}

export interface Filters {
  /** খালি মানে সব এলাকা */
  area: string;
  /** খালি মানে সবাই */
  gender: string;
}

export interface Area {
  code: string;
  name: string;
  total: number;
  male: number;
  female: number;
}
