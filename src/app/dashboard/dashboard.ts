import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgApexchartsModule, ChartComponent, ApexChart, ApexAxisChartSeries, ApexNonAxisChartSeries, ApexXAxis, ApexResponsive } from 'ng-apexcharts';
import { DepartmentService } from '../services/department.service';

export type PieChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  responsive: ApexResponsive[];
};

export type BarChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  responsive: ApexResponsive[];
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  departments: any[] = [];

  // Pie chart
  @ViewChild('pieChart') pieChart?: ChartComponent;
  pieChartOptions: Partial<PieChartOptions> = {
    series: [],
    chart: {
      type: 'pie',
      width: 400
    },
    labels: [],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: { width: 300 },
          legend: { position: 'bottom' }
        }
      }
    ]
  };

  // Bar chart
  @ViewChild('barChart') barChart?: ChartComponent;
  barChartOptions: Partial<BarChartOptions> = {
    series: [{ name: 'Departments', data: [] }],
    chart: { type: 'bar', height: 350 },
    xaxis: { categories: [] },
    responsive: []
  };

  constructor(private departmentService: DepartmentService) {}

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments() {
    this.departmentService.getDepartments().subscribe({
      next: (res: any) => {
        this.departments = res.data ?? res ?? [];
        this.updateCharts();
      },
      error: (err) => {
        console.error('Error loading departments', err);
      }
    });
  }

  updateCharts() {
    const labels = this.departments.map(d => d.name);
    const series = this.departments.map(() => 1); // Each dept counts as 1

    this.pieChartOptions = { ...this.pieChartOptions, labels, series };

    this.barChartOptions = {
      ...this.barChartOptions,
      xaxis: { categories: labels },
      series: [{ name: 'Departments', data: series }]
    };
  }
}
