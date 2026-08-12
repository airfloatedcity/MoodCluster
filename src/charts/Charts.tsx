import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, RadarChart, ScatterChart } from 'echarts/charts';
import { GridComponent, LegendComponent, RadarComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { ECharts, EChartsOption } from 'echarts';
import type { ClusterPoint, Genre, GenreSummary } from '../data/types';

echarts.use([BarChart, RadarChart, ScatterChart, GridComponent, LegendComponent, RadarComponent, TooltipComponent, CanvasRenderer]);

const colors = ['#2d6680', '#b67a39', '#51817a', '#9b7755', '#75639d', '#b96a3c', '#5a8791', '#384a70', '#be5d49', '#99677e', '#a07e48', '#3f617c', '#4d8b84'];

function useChart(ref: RefObject<HTMLDivElement | null>, option: EChartsOption) {
  const instance = useRef<ECharts | null>(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    instance.current?.dispose();
    const chart = echarts.init(ref.current);
    instance.current = chart;
    chart.setOption(option);
    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.dispose();
      instance.current = null;
    };
  }, [option, ref]);
}

export function GenreCountChart({ genres, selected }: { genres: GenreSummary[]; selected: Genre }) {
  const ref = useRef<HTMLDivElement>(null);
  const option: EChartsOption = {
    animationDuration: 450,
    grid: { left: 6, right: 14, top: 12, bottom: 60, containLabel: true },
    tooltip: { trigger: 'axis', valueFormatter: (value) => Number(value).toLocaleString() },
    xAxis: { type: 'category', data: genres.map((g) => g.name), axisLabel: { interval: 0, rotate: 35, color: '#5e6972', fontSize: 10 }, axisLine: { lineStyle: { color: '#cbd4d7' } } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#e4eaeb' } }, axisLabel: { color: '#7a8589', fontSize: 10 } },
    series: [{ type: 'bar', data: genres.map((g, index) => ({ value: g.trackCount, itemStyle: { color: g.name === selected ? '#17a9a0' : colors[index] } })), barMaxWidth: 26 }],
  };
  useChart(ref, option);
  return <div ref={ref} className="chart-canvas" role="img" aria-label={`${selected} is highlighted in a bar chart comparing track counts across the available genre labels.`} />;
}

export function AcousticRadarChart({ genre }: { genre: GenreSummary }) {
  const ref = useRef<HTMLDivElement>(null);
  const features = [
    ['Valence', genre.averages.valence],
    ['Energy', genre.averages.energy],
    ['Loudness', (genre.averages.loudness + 60) / 64],
    ['Danceability', genre.averages.danceability],
    ['Acousticness', genre.averages.acousticness],
    ['Instrumentalness', genre.averages.instrumentalness],
    ['Liveness', genre.averages.liveness],
    ['Speechiness', genre.averages.speechiness],
  ] as const;
  const option: EChartsOption = {
    animationDuration: 450,
    radar: { center: ['50%', '54%'], radius: '60%', indicator: features.map(([name]) => ({ name, max: 1 })), axisName: { color: '#53636a', fontSize: 9 }, splitArea: { areaStyle: { color: ['#fff', '#f6f8f8'] } }, splitLine: { lineStyle: { color: '#dbe4e5' } }, axisLine: { lineStyle: { color: '#dbe4e5' } } },
    series: [{ type: 'radar', data: [{ value: features.map(([, value]) => Math.max(0, Math.min(1, value))), name: genre.name, lineStyle: { color: '#168d86', width: 2 }, itemStyle: { color: '#168d86' }, areaStyle: { color: 'rgba(23, 169, 160, 0.22)' } }] }],
  };
  useChart(ref, option);
  return <div ref={ref} className="chart-canvas" role="img" aria-label={`${genre.name} radar chart using the study's eight acoustic features.`} />;
}

export function ClusterScatterChart({ points, selected }: { points: ClusterPoint[]; selected: Genre }) {
  const ref = useRef<HTMLDivElement>(null);
  const option: EChartsOption = {
    animationDuration: 500,
    grid: { left: 40, right: 18, top: 20, bottom: 34 },
    tooltip: { formatter: (params) => { const p = params as unknown as { data: [number, number, string, string] }; return `${p.data[2]}<br/>Energy ${p.data[0].toFixed(2)} · Valence ${p.data[1].toFixed(2)}`; } },
    xAxis: { type: 'value', name: 'Energy', min: 0, max: 1, nameTextStyle: { color: '#647279', fontSize: 10 }, axisLabel: { color: '#7a8589', fontSize: 10 }, splitLine: { lineStyle: { color: '#edf1f1' } } },
    yAxis: { type: 'value', name: 'Valence', min: 0, max: 1, nameTextStyle: { color: '#647279', fontSize: 10 }, axisLabel: { color: '#7a8589', fontSize: 10 }, splitLine: { lineStyle: { color: '#edf1f1' } } },
    series: [{ type: 'scatter', symbolSize: (value) => value[2] === selected ? 9 : 5, data: points.map((point) => [point.x, point.y, point.genre, point.name]), itemStyle: { color: (params) => (params.data as [number, number, string])[2] === selected ? '#17a9a0' : '#99aeb3', opacity: 0.7 } }],
  };
  useChart(ref, option);
  return <div ref={ref} className="scatter-canvas" role="img" aria-label={`A sample of ${points.length} tracks positioned by energy and valence. ${selected} tracks are highlighted.`} />;
}
