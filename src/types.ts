export type Item = {
  id: string;
  name: string;
  packed: boolean;
  category: string;
  quantity?: number;
  reason?: string;
};

export type Trip = {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  duration: number;
  activities: string[];
  items: Item[];
  scenarioId?: string;
  weatherForecast?: string;
  packingTips?: string[];
};

export type Scenario = {
  id: string;
  name: string;
  description: string;
  iconName: string;
  color: string;
  image: string;
  presetItems: Omit<Item, 'id' | 'packed'>[];
};

export type GeneratedCategory = {
  name: string;
  items: {
    name: string;
    quantity: number;
    reason?: string;
    packed?: boolean;
  }[];
};

export type GeneratedPackingList = {
  categories: GeneratedCategory[];
  weatherForecast: string;
  packingTips: string[];
};
