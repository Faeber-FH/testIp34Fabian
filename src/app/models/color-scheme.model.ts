import { ScaleType } from "@swimlane/ngx-charts";

/**
 * Standard color scheme for the charts.
 */
export const standardColorScheme = {
  name: 'standard',
  selectable: true,
  group: ScaleType.Ordinal,
  domain: [
    '#0014E6', '#6E14DC', '#DC005A', '#F050FA', '#00F0A0',
    '#F0F500', '#FF0000', '#FFA500', '#32CD32', '#00CED1',
    '#1E90FF', '#FF6347', '#7B68EE', '#008080', '#FFD700'
  ]
}