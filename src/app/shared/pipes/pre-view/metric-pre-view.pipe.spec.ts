import { MetricPreViewPipe } from './metric-pre-view.pipe';

describe('MetricPreViewPipe', () => {
  let pipe: MetricPreViewPipe;

  beforeEach(() => {
    pipe = new MetricPreViewPipe();
  });

  it('should transform the value using getMetricLabel', () => {
    const value = 'min';
    const type = 'function';
    expect(pipe.transform(value, type)).toBe('Minimum');
  });
});
