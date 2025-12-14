import { CnpcReport, Dataset } from '../types';

export const getMockDataset = (): Dataset => ({
  fileName: "演示数据_生产日报.xlsx",
  columns: [],
  data: [],
  numericColumns: [],
  categoricalColumns: []
});

export const getMockCnpcReport = (): CnpcReport => {
  return {
    effectiveness: [
      { name: 'A', value: 450 },
      { name: 'B', value: 320 },
      { name: 'C', value: 150 },
      { name: 'D', value: 80 },
    ],
    monthlyStats: [
      { date: '2023-01', wellCount: 45, avgSteam: 120.5, avgDrainage: 4.2, avgOilCurrent: 12.5, avgOilPrev: 10.1, oilSightCount: 15 },
      { date: '2023-02', wellCount: 48, avgSteam: 115.0, avgDrainage: 4.5, avgOilCurrent: 13.2, avgOilPrev: 10.8, oilSightCount: 18 },
      { date: '2023-03', wellCount: 52, avgSteam: 130.2, avgDrainage: 3.8, avgOilCurrent: 14.5, avgOilPrev: 11.2, oilSightCount: 22 },
      { date: '2023-04', wellCount: 50, avgSteam: 125.8, avgDrainage: 4.0, avgOilCurrent: 14.1, avgOilPrev: 11.5, oilSightCount: 19 },
      { date: '2023-05', wellCount: 55, avgSteam: 140.5, avgDrainage: 3.5, avgOilCurrent: 15.8, avgOilPrev: 12.0, oilSightCount: 25 },
      { date: '2023-06', wellCount: 58, avgSteam: 138.2, avgDrainage: 3.6, avgOilCurrent: 16.2, avgOilPrev: 12.5, oilSightCount: 28 },
      { date: '2023-07', wellCount: 60, avgSteam: 145.0, avgDrainage: 3.2, avgOilCurrent: 17.5, avgOilPrev: 13.0, oilSightCount: 30 },
      { date: '2023-08', wellCount: 62, avgSteam: 142.5, avgDrainage: 3.4, avgOilCurrent: 17.0, avgOilPrev: 13.2, oilSightCount: 29 },
      { date: '2023-09', wellCount: 65, avgSteam: 150.1, avgDrainage: 3.0, avgOilCurrent: 18.2, avgOilPrev: 13.5, oilSightCount: 35 },
      { date: '2023-10', wellCount: 63, avgSteam: 148.0, avgDrainage: 3.1, avgOilCurrent: 17.8, avgOilPrev: 13.8, oilSightCount: 32 },
      { date: '2023-11', wellCount: 59, avgSteam: 135.5, avgDrainage: 3.9, avgOilCurrent: 15.5, avgOilPrev: 12.5, oilSightCount: 20 },
      { date: '2023-12', wellCount: 55, avgSteam: 128.0, avgDrainage: 4.1, avgOilCurrent: 14.0, avgOilPrev: 11.8, oilSightCount: 16 },
    ],
    measureTypeStats: [
      { type: '压裂', currentCount: 120, prevCount: 100, currentOil: 540.5, prevOil: 450.2 },
      { type: '补孔', currentCount: 85, prevCount: 90, currentOil: 320.1, prevOil: 340.5 },
      { type: '酸化', currentCount: 60, prevCount: 50, currentOil: 210.8, prevOil: 180.2 },
      { type: '卡堵水', currentCount: 45, prevCount: 40, currentOil: 150.5, prevOil: 130.0 },
      { type: '防砂', currentCount: 30, prevCount: 25, currentOil: 95.2, prevOil: 80.5 },
    ]
  };
};