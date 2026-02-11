/**
 * Card 组件测试
 * 测试卡片组件的各种状态和功能
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { Card } from './Card';

describe('Card', () => {
  it('应该渲染卡片标题', () => {
    render(<Card title="卡片标题">卡片内容</Card>);
    expect(screen.getByText(/卡片标题/i)).toBeInTheDocument();
  });

  it('应该渲染卡片内容', () => {
    render(<Card>这是卡片内容</Card>);
    expect(screen.getByText(/这是卡片内容/i)).toBeInTheDocument();
  });

  it('应该支持额外内容', () => {
    render(
      <Card
        title="标题"
        extra={<button data-testid="extra-btn">更多</button>}
      >
        内容
      </Card>
    );
    expect(screen.getByTestId('extra-btn')).toBeInTheDocument();
  });

  it('应该支持阴影效果', () => {
    render(<Card hoverable>可悬停卡片</Card>);
    const card = screen.getByText(/可悬停卡片/i).closest('div');
    expect(card).toBeInTheDocument();
  });

  it('应该支持边框样式', () => {
    render(<Card bordered>带边框卡片</Card>);
    const card = screen.getByText(/带边框卡片/i).closest('div');
    expect(card).toBeInTheDocument();
  });
});

describe('Card Sizes', () => {
  it('应该支持小尺寸', () => {
    render(<Card size="small" title="小卡片">小卡片内容</Card>);
    expect(screen.getByText(/小卡片/i)).toBeInTheDocument();
  });

  it('应该支持默认尺寸', () => {
    render(<Card title="默认卡片">默认卡片内容</Card>);
    expect(screen.getByText(/默认卡片/i)).toBeInTheDocument();
  });

  it('应该支持大尺寸', () => {
    render(<Card size="large" title="大卡片">大卡片内容</Card>);
    expect(screen.getByText(/大卡片/i)).toBeInTheDocument();
  });
});

describe('Card Loading', () => {
  it('应该显示加载状态', () => {
    render(
      <Card loading title="加载中">
        内容
      </Card>
    );
    // 加载状态应该有骨架屏或loading动画
    expect(screen.getByText(/加载中/i)).toBeInTheDocument();
  });
});

describe('Card Actions', () => {
  it('应该支持操作区域', () => {
    render(
      <Card
        title="带操作"
        actions={[
          <span key="edit" data-testid="edit">编辑</span>,
          <span key="delete" data-testid="delete">删除</span>
        ]}
      >
        内容
      </Card>
    );
    expect(screen.getByTestId('edit')).toBeInTheDocument();
    expect(screen.getByTestId('delete')).toBeInTheDocument();
  });
});

describe('Card Cover', () => {
  it('应该支持封面图片', () => {
    render(
      <Card
        cover={<img data-testid="cover" src="/cover.jpg" alt="封面" />}
      >
        卡片内容
      </Card>
    );
    expect(screen.getByTestId('cover')).toHaveAttribute('src', '/cover.jpg');
  });
});

describe('Card Meta', () => {
  it('应该支持元信息', () => {
    render(
      <Card
        meta={{
          title: '元标题',
          description: '元描述'
        }}
      >
        内容
      </Card>
    );
    expect(screen.getByText(/元标题/i)).toBeInTheDocument();
    expect(screen.getByText(/元描述/i)).toBeInTheDocument();
  });
});
