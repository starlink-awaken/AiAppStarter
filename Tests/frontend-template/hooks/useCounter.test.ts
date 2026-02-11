/**
 * useCounter Hook 测试
 * 测试计数器Hook的基本功能和行为
 */
import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useCounter } from './useCounter';

describe('useCounter', () => {
  it('应该返回初始值', () => {
    const { result } = renderHook(() => useCounter());
    expect(result.current.count).toBe(0);
  });

  it('应该支持自定义初始值', () => {
    const { result } = renderHook(() => useCounter(10));
    expect(result.current.count).toBe(10);
  });

  it('increment应该增加计数', () => {
    const { result } = renderHook(() => useCounter());
    act(() => {
      result.current.increment();
    });
    expect(result.current.count).toBe(1);
  });

  it('decrement应该减少计数', () => {
    const { result } = renderHook(() => useCounter(5));
    act(() => {
      result.current.decrement();
    });
    expect(result.current.count).toBe(4);
  });

  it('incrementN应该增加指定数量', () => {
    const { result } = renderHook(() => useCounter(0));
    act(() => {
      result.current.incrementN(5);
    });
    expect(result.current.count).toBe(5);
  });

  it('decrementN应该减少指定数量', () => {
    const { result } = renderHook(() => useCounter(10));
    act(() => {
      result.current.decrementN(3);
    });
    expect(result.current.count).toBe(7);
  });

  it('reset应该重置为初始值', () => {
    const { result } = renderHook(() => useCounter(5));
    act(() => {
      result.current.increment();
      result.current.increment();
      result.current.reset();
    });
    expect(result.current.count).toBe(5);
  });

  it('setCount应该设置指定值', () => {
    const { result } = renderHook(() => useCounter(0));
    act(() => {
      result.current.setCount(100);
    });
    expect(result.current.count).toBe(100);
  });
});

describe('useCounter with Min/Max', () => {
  it('应该限制最小值', () => {
    const { result } = renderHook(() => useCounter(0, { min: 0, max: 10 }));
    act(() => {
      result.current.decrement();
    });
    expect(result.current.count).toBe(0);
  });

  it('应该限制最大值', () => {
    const { result } = renderHook(() => useCounter(10, { min: 0, max: 10 }));
    act(() => {
      result.current.increment();
    });
    expect(result.current.count).toBe(10);
  });

  it('应该允许在范围内变化', () => {
    const { result } = renderHook(() => useCounter(5, { min: 0, max: 10 }));
    act(() => {
      result.current.increment();
      result.current.increment();
      result.current.decrement();
    });
    expect(result.current.count).toBe(6);
  });
});

describe('useCounter with Step', () => {
  it('应该使用自定义步长', () => {
    const { result } = renderHook(() => useCounter(0, { step: 5 }));
    act(() => {
      result.current.increment();
    });
    expect(result.current.count).toBe(5);
  });

  it('decrement应该使用自定义步长', () => {
    const { result } = renderHook(() => useCounter(10, { step: 3 }));
    act(() => {
      result.current.decrement();
    });
    expect(result.current.count).toBe(7);
  });
});
