/**
 * useFetch Hook 测试
 * 测试数据获取Hook的各种状态和场景
 */
import { renderHook, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useFetch } from './useFetch';

describe('useFetch', () => {
  const mockSuccessData = { id: 1, name: '测试数据' };
  const mockFetch = vi.fn();

  beforeEach(() => {
    mockFetch.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('初始状态应该是loading', async () => {
    mockFetch.mockImplementation(() => new Promise(() => {}));
    const { result } = renderHook(() => useFetch(mockFetch));
    expect(result.current.loading).toBe(true);
  });

  it('成功时应该返回数据和状态', async () => {
    mockFetch.mockResolvedValue(mockSuccessData);
    const { result } = renderHook(() => useFetch(mockFetch));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual(mockSuccessData);
    expect(result.current.error).toBeNull();
  });

  it('失败时应该返回错误信息', async () => {
    const mockError = new Error('请求失败');
    mockFetch.mockRejectedValue(mockError);
    const { result } = renderHook(() => useFetch(mockFetch));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toEqual(mockError);
    expect(result.current.data).toBeNull();
  });

  it('应该支持手动触发刷新', async () => {
    mockFetch.mockResolvedValue(mockSuccessData);
    const { result, rerender } = renderHook(() => useFetch(mockFetch));
    await waitFor(() => expect(result.current.loading).toBe(false));
    const firstData = result.current.data;
    mockFetch.mockResolvedValue({ ...mockSuccessData, name: '新数据' });
    act(() => {
      result.current.refetch();
    });
    await waitFor(() => expect(result.current.data.name).toBe('新数据'));
  });
});

describe('useFetch with Options', () => {
  it('应该支持立即执行', async () => {
    mockFetch.mockResolvedValue({ success: true });
    const { result } = renderHook(() => useFetch(mockFetch, { immediate: true }));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('immediate为false时不立即执行', async () => {
    mockFetch.mockResolvedValue({ success: true });
    const { result } = renderHook(() => useFetch(mockFetch, { immediate: false }));
    expect(result.current.loading).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('应该支持依赖数组', async () => {
    mockFetch.mockResolvedValue({ deps: true });
    const { rerender } = renderHook(
      ({ deps }) => useFetch(mockFetch, { deps }),
      { initialProps: { deps: [1] } }
    );
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));
    rerender({ deps: [2] });
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(2));
  });
});

describe('useFetch with Transform', () => {
  it('应该支持数据转换', async () => {
    const rawData = { raw: '原始数据' };
    mockFetch.mockResolvedValue(rawData);
    const { result } = renderHook(() =>
      useFetch(mockFetch, { transform: (data) => ({ transformed: data.raw }) })
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual({ transformed: '原始数据' });
  });
});

describe('useFetch Cache', () => {
  it('相同URL应该使用缓存', async () => {
    mockFetch.mockResolvedValue({ cached: true });
    const { result } = renderHook(() =>
      useFetch(mockFetch, { cacheTime: 60000 })
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    // 第二次调用应该使用缓存
    const { result: result2 } = renderHook(() =>
      useFetch(mockFetch, { cacheTime: 60000 })
    );
    expect(result2.current.data).toEqual({ cached: true });
  });
});
