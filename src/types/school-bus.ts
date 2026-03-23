export type Driver = {
  id: number;
  name: string;
};

export type SchoolBus = {
  id: number;
  carNo: string;
  carType: string;
  driverId?: number;
  driver?: Driver;
  createdAt: string;
  updatedAt: string;
};
