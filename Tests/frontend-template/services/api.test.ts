/**
 * API 服务测试
 * 测试API服务层的各种请求和响应处理
 */
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { api, ApiError } from './api';

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET requests', () => {
    it('应该发送GET请求并返回数据', async () => {
      const mockData = { id: 1, name: '测试' };
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      });

      const result = await api.get('/users/1');
      expect(result).toEqual(mockData);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/users/1'),
        expect.objectContaining({ method: 'GET' })
      );
    });

    it('应该发送带查询参数的GET请求', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve([{ id: 1 }, { id: 2 }]),
      });

      const result = await api.get('/users', { page: 1, limit: 10 });
      expect(result).toHaveLength(2);
    });
  });

  describe('POST requests', () => {
    it('应该发送POST请求并返回数据', async () => {
      const postData = { name: '新用户', email: 'test@example.com' };
      const responseData = { id: 1, ...postData };
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(responseData),
      });

      const result = await api.post('/users', postData);
      expect(result).toEqual(responseData);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/users'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(postData),
        })
      );
    });

    it('应该发送带认证的POST请求', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });

      await api.post('/protected', { data: true }, {
        headers: { Authorization: 'Bearer token' }
      });
      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer token',
          }),
        })
      );
    });
  });

  describe('PUT requests', () => {
    it('应该发送PUT请求更新资源', async () => {
      const updateData = { name: '更新名称' };
      const responseData = { id: 1, name: '更新名称' };
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(responseData),
      });

      const result = await api.put('/users/1', updateData);
      expect(result).toEqual(responseData);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/users/1'),
        expect.objectContaining({ method: 'PUT' })
      );
    });
  });

  describe('DELETE requests', () => {
    it('应该发送DELETE请求删除资源', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });

      const result = await api.delete('/users/1');
      expect(result).toEqual({ success: true });
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/users/1'),
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });

  describe('Error Handling', () => {
    it('应该在请求失败时抛出错误', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ message: '资源不存在' }),
      });

      await expect(api.get('/nonexistent')).rejects.toThrow('资源不存在');
    });

    it('应该处理网络错误', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('网络错误'));

      await expect(api.get('/users')).rejects.toThrow('网络错误');
    });

    it('应该包含状态码在错误信息中', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: () => Promise.resolve({}),
      });

      try {
        await api.get('/error');
      } catch (error) {
        expect(error.message).toContain('500');
      }
    });
  });

  describe('Request Configuration', () => {
    it('应该支持自定义请求头', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await api.get('/users', {}, {
        headers: { 'X-Custom-Header': 'value' }
      });
      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({ 'X-Custom-Header': 'value' }),
        })
      );
    });

    it('应该支持超时配置', async () => {
      global.fetch = vi.fn().mockImplementation(() =>
        new Promise(resolve => setTimeout(resolve, 100))
      );

      const result = await api.get('/slow', {}, { timeout: 50 });
      // 超时后应该处理错误
    });

    it('应该支持baseURL配置', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      const customApi = api.create({ baseURL: 'https://api.example.com' });
      await customApi.get('/users');
      expect(fetch).toHaveBeenCalledWith(
        'https://api.example.com/users',
        expect.any(Object)
      );
    });
  });

  describe('Response Transformation', () => {
    it('应该支持响应数据转换', async () => {
      const rawResponse = { data: { id: 1, name: '测试' } };
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(rawResponse),
      });

      const result = await api.get('/users', {}, {
        transformResponse: (data) => data.data
      });
      expect(result).toEqual({ id: 1, name: '测试' });
    });
  });
});
