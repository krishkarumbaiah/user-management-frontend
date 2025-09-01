import { Component } from '@angular/core';
import {
  NgApexchartsModule,
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexLegend,
  ApexGrid,
  ApexTooltip
} from 'ng-apexcharts';

@Component({
  selector: 'app-user-chart',
  standalone: true,
  imports: [NgApexchartsModule],
  template: `
    <apx-chart
      [series]="series"
      [chart]="chart"
      [xaxis]="xaxis"
      [title]="title"
      [dataLabels]="dataLabels"
      [legend]="legend"
      [grid]="grid"
      [tooltip]="tooltip">
    </apx-chart>
  `,
  styles: [`
    :host { display:block; }
    apx-chart { max-width: 680px; margin: 16px auto; }
  `]
})
export class UserChartComponent {
  series: ApexAxisChartSeries = [
    {
      name: 'Users Count',
      data: [5, 3, 10] // <- replace with your dynamic data later
    }
  ];

  chart: ApexChart = {
    type: 'bar',
    height: 360,
    toolbar: { show: false }
  };

  xaxis: ApexXAxis = {
    categories: ['HR', 'Manager', 'Employee']
  };

  title: ApexTitleSubtitle = {
    text: 'Users by Role',
    align: 'center'
  };

  dataLabels: ApexDataLabels = { enabled: true };

  legend: ApexLegend = { position: 'top' };

  grid: ApexGrid = { strokeDashArray: 3 };

  tooltip: ApexTooltip = { enabled: true };
}
