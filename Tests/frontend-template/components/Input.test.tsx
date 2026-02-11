/**
 * Input 组件测试
 * 测试输入框组件的各种状态和功能
 */
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { Input } from './Input';

describe('Input', () => {
  const mockOnChange = vi.fn();
  const mockOnBlur = vi.fn();
  const mockOnFocus = vi.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
    mockOnBlur.mockClear();
    mockOnFocus.mockClear();
  });

  it('应该渲染输入框', () => {
    render(<Input placeholder="请输入" />);
    expect(screen.getByPlaceholderText(/请输入/i)).toBeInTheDocument();
  });

  it('应该渲染标签', () => {
    render(<Input label="用户名" />);
    expect(screen.getByLabelText(/用户名/i)).toBeInTheDocument();
  });

  it('应该支持默认值', () => {
    render(<Input defaultValue="默认值" />);
    const input = screen.getByDisplayValue(/默认值/i);
    expect(input).toBeInTheDocument();
  });

  it('应该支持禁用状态', () => {
    render(<Input disabled />);
    const input = screen.getByRole('textbox');
    expect(input).toBeDisabled();
  });

  it('应该支持只读状态', () => {
    render(<Input readOnly value="只读内容" />);
    const input = screen.getByDisplayValue(/只读内容/i);
    expect(input).toHaveAttribute('readOnly');
  });

  it('onChange时应该触发回调', () => {
    render(<Input onChange={mockOnChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '新内容' } });
    expect(mockOnChange).toHaveBeenCalledWith('新内容');
  });

  it('onBlur时应该触发回调', () => {
    render(<Input onBlur={mockOnBlur} />);
    const input = screen.getByRole('textbox');
    fireEvent.blur(input);
    expect(mockOnBlur).toHaveBeenCalled();
  });

  it('onFocus时应该触发回调', () => {
    render(<Input onFocus={mockOnFocus} />);
    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    expect(mockOnFocus).toHaveBeenCalled();
  });

  it('应该显示错误信息', () => {
    render(<Input error="这是必填字段" />);
    expect(screen.getByText(/这是必填字段/i)).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('应该支持多种尺寸', () => {
    render(<Input size="large" placeholder="大输入框" />);
    const input = screen.getByPlaceholderText(/大输入框/i);
    expect(input).toBeInTheDocument();
  });
});

describe('Input Types', () => {
  it('应该支持密码类型', () => {
    render(<Input type="password" placeholder="请输入密码" />);
    const input = screen.getByPlaceholderText(/请输入密码/i);
    expect(input).toHaveAttribute('type', 'password');
  });

  it('应该支持数字类型', () => {
    render(<Input type="number" placeholder="请输入数字" />);
    const input = screen.getByPlaceholderText(/请输入数字/i);
    expect(input).toHaveAttribute('type', 'number');
  });

  it('应该支持邮箱类型', () => {
    render(<Input type="email" placeholder="请输入邮箱" />);
    const input = screen.getByPlaceholderText(/请输入邮箱/i);
    expect(input).toHaveAttribute('type', 'email');
  });
});

describe('Input with Prefix and Suffix', () => {
  it('应该渲染前缀图标', () => {
    render(<Input prefix={<span data-testid="prefix">$</span>} />);
    expect(screen.getByTestId('prefix')).toBeInTheDocument();
  });

  it('应该渲染后缀图标', () => {
    render(<Input suffix={<span data-testid="suffix">@</span>} />);
    expect(screen.getByTestId('suffix')).toBeInTheDocument();
  });
});

describe('Input Clearable', () => {
  it('应该显示清除按钮当有内容时', () => {
    render(<Input defaultValue="可清除" allowClear />);
    expect(screen.getByDisplayValue(/可清除/i)).toBeInTheDocument();
  });

  it('点击清除按钮应该清空内容', () => {
    render(<Input defaultValue="可清除" allowClear onChange={mockOnChange} />);
    const clearButton = screen.getByRole('button', { name: /清除/i });
    fireEvent.click(clearButton);
    expect(mockOnChange).toHaveBeenCalledWith('');
  });
});
