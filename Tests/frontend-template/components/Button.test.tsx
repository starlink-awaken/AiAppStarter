/**
 * Button 组件测试
 * 测试按钮组件的各种状态和行为
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { Button } from './Button';

describe('Button', () => {
  const mockOnClick = vi.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  it('应该渲染按钮文本', () => {
    render(<Button>点击我</Button>);
    expect(screen.getByRole('button', { name: /点击我/i })).toBeInTheDocument();
  });

  it('应该渲染主要类型按钮', () => {
    render(<Button variant="primary">主要按钮</Button>);
    const button = screen.getByRole('button', { name: /主要按钮/i });
    expect(button).toBeInTheDocument();
  });

  it('应该渲染次要类型按钮', () => {
    render(<Button variant="secondary">次要按钮</Button>);
    const button = screen.getByRole('button', { name: /次要按钮/i });
    expect(button).toBeInTheDocument();
  });

  it('应该渲染危险类型按钮', () => {
    render(<Button variant="danger">危险按钮</Button>);
    const button = screen.getByRole('button', { name: /危险按钮/i });
    expect(button).toBeInTheDocument();
  });

  it('应该支持禁用状态', () => {
    render(<Button disabled>禁用按钮</Button>);
    const button = screen.getByRole('button', { name: /禁用按钮/i });
    expect(button).toBeDisabled();
  });

  it('应该支持加载状态', () => {
    render(<Button loading>加载中</Button>);
    expect(screen.getByText(/加载中/i)).toBeInTheDocument();
    // 加载状态下按钮应该禁用
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('应该支持小尺寸', () => {
    render(<Button size="small">小按钮</Button>);
    const button = screen.getByRole('button', { name: /小按钮/i });
    expect(button).toBeInTheDocument();
  });

  it('应该支持大尺寸', () => {
    render(<Button size="large">大按钮</Button>);
    const button = screen.getByRole('button', { name: /大按钮/i });
    expect(button).toBeInTheDocument();
  });

  it('点击时应该触发onClick回调', () => {
    render(<Button onClick={mockOnClick}>可点击按钮</Button>);
    const button = screen.getByRole('button', { name: /可点击按钮/i });
    fireEvent.click(button);
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('禁用状态下点击不应该触发onClick回调', () => {
    render(<Button disabled onClick={mockOnClick}>禁用按钮</Button>);
    const button = screen.getByRole('button', { name: /禁用按钮/i });
    fireEvent.click(button);
    expect(mockOnClick).not.toHaveBeenCalled();
  });

  it('应该渲染完整宽度按钮', () => {
    render(<Button block>全宽按钮</Button>);
    const button = screen.getByRole('button', { name: /全宽按钮/i });
    expect(button).toHaveStyle({ width: '100%' });
  });
});

describe('Button Variants', () => {
  it('应该渲染轮廓按钮', () => {
    render(<Button variant="outline">轮廓按钮</Button>);
    expect(screen.getByRole('button', { name: /轮廓按钮/i })).toBeInTheDocument();
  });

  it('应该渲染文本按钮', () => {
    render(<Button variant="text">文本按钮</Button>);
    expect(screen.getByRole('button', { name: /文本按钮/i })).toBeInTheDocument();
  });
});
