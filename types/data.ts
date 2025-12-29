export type Child = {
  id: string;
  childName: string;
  fatherName: string;
  motherName: string;
  birthDate: string;
  phone: string;
};

export type Attendance = {
  id: string;
  childName: string;
  time: string;
};

export type AppData = {
  children: Child[];
  attendance: {
    [date: string]: Attendance[];
  };
};
