import React from 'react';
import { Descriptions, Tag, Typography, Space } from 'antd';

const { Title, Text } = Typography;

interface QuickViewContentProps {
    product: any;
}

export const QuickViewContent: React.FC<QuickViewContentProps> = ({ product }) => {
    if (!product) return null;

    // Spójne formatowanie ceny takie samo jak w ProductBox.tsx
    const idString = String(product.id).padEnd(4, '0');
    const formattedPrice = `${idString.slice(0, 3)}.${idString.slice(3, 4)} zł`;

    return (
        <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <img
                    src={`/${product.id}.jpg`}
                    alt={product.productDisplayName}
                    style={{
                        width: 100,
                        height: 130,
                        objectFit: 'cover',
                        objectPosition: 'top',
                        borderRadius: '8px',
                        flexShrink: 0
                    }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <Space size={[0, 4]} wrap>
                        {product.masterCategory && <Tag color="blue" style={{ margin: 0 }}>{product.masterCategory}</Tag>}
                        {product.subCategory && <Tag style={{ margin: 0 }}>{product.subCategory}</Tag>}
                    </Space>
                    <Title level={5} style={{ margin: '4px 0', fontSize: '14px', lineHeight: 1.3 }}>
                        {product.productDisplayName}
                    </Title>
                    <Text type="danger" style={{ fontSize: '16px', fontWeight: 700 }}>
                        {formattedPrice}
                    </Text>
                </div>
            </div>

            <Descriptions column={2} size="small" bordered>
                <Descriptions.Item label="Gender">{product.gender || '-'}</Descriptions.Item>
                <Descriptions.Item label="Color">{product.baseColour || '-'}</Descriptions.Item>
                <Descriptions.Item label="Type">{product.articleType || '-'}</Descriptions.Item>
                <Descriptions.Item label="Season">{product.season || '-'}</Descriptions.Item>
                <Descriptions.Item label="Usage">{product.usage_type || '-'}</Descriptions.Item>
                <Descriptions.Item label="Year">{product.year || '-'}</Descriptions.Item>
            </Descriptions>
        </div>
    );
};