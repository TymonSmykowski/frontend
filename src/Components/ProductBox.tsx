import { useState, useEffect } from "react";
import { Card, Button, Modal, Typography, Tag, Space, message } from "antd";
import { HeartOutlined, HeartFilled, ShoppingCartOutlined, EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";

const { Title, Text } = Typography;

const TOGGLE_FAVORITE = gql`
    mutation ToggleFavorite($userId: ID!, $productId: ID!) {
        toggleFavorite(userId: $userId, productId: $productId)
    }
`;

const TOGGLE_CART = gql`
    mutation ToggleCart($userId: ID!, $productId: ID!) {
        toggleCart(userId: $userId, productId: $productId)
    }
`;

const handleImgError = (e: any, id: string | number) => {
    const target = e.currentTarget;
    if (!target.dataset.step) {
        target.dataset.step = "1";
        target.src = `/photos/${id}.jpg`;
    } else if (target.dataset.step === "1") {
        target.dataset.step = "2";
        target.src = `/images/images/${id}.jpg`;
    } else if (target.dataset.step === "2") {
        target.dataset.step = "3";
        target.src = `https://placehold.co/300x400?text=Product+${id}`;
    }
};

export function ProductBox({ product, initialIsFavorite, initialIsInCart }: any) {
    const navigate = useNavigate();
    const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
    const [isInCart, setIsInCart] = useState(initialIsInCart);
    const [quickViewOpen, setQuickViewOpen] = useState(false);

    useEffect(() => {
        setIsFavorite(initialIsFavorite);
    }, [initialIsFavorite]);

    useEffect(() => {
        setIsInCart(initialIsInCart);
    }, [initialIsInCart]);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const [toggleFavMutation] = useMutation(TOGGLE_FAVORITE);
    const [toggleCartMutation] = useMutation(TOGGLE_CART);

    const price = (Number(product.id) / 10).toFixed(2);
    const imageUrl = `/public/${product.id}.jpg`;

    const handleToggleFavorite = async (e: any) => {
        e.stopPropagation();
        if (user) {
            const res = await toggleFavMutation({ variables: { userId: user.id, productId: product.id } });
            setIsFavorite(res.data.toggleFavorite);
        } else {
            const guestFavs = JSON.parse(localStorage.getItem('guestFavorites') || '[]');
            const exists = guestFavs.some((p: any) => p.id === product.id);
            const updated = exists ? guestFavs.filter((p: any) => p.id !== product.id) : [...guestFavs, product];
            localStorage.setItem('guestFavorites', JSON.stringify(updated));
            setIsFavorite(!exists);
        }
        window.dispatchEvent(new Event('storeUpdated'));
    };

    const handleToggleCart = async (e: any) => {
        e.stopPropagation();
        if (user) {
            const res = await toggleCartMutation({ variables: { userId: user.id, productId: product.id } });
            setIsInCart(res.data.toggleCart);
            message.success(res.data.toggleCart ? "Added to cart" : "Removed from cart");
        } else {
            const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
            const exists = guestCart.some((p: any) => p.id === product.id);
            const updated = exists ? guestCart.filter((p: any) => p.id !== product.id) : [...guestCart, product];
            localStorage.setItem('guestCart', JSON.stringify(updated));
            setIsInCart(!exists);
            message.success(!exists ? "Added to cart" : "Removed from cart");
        }
        window.dispatchEvent(new Event('storeUpdated'));
    };

    return (
        <>
            <Card
                hoverable
                style={{ width: 260, borderRadius: 12, overflow: 'hidden' }}
                cover={
                    <div style={{ position: 'relative', height: 280, overflow: 'hidden' }} onClick={() => navigate(`/product/${product.id}`)}>
                        <img
                            alt={product.productDisplayName}
                            src={imageUrl}
                            onError={(e) => handleImgError(e, product.id)}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <Button
                            shape="round"
                            icon={<EyeOutlined />}
                            size="small"
                            style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', opacity: 0.9 }}
                            onClick={(e) => {
                                e.stopPropagation();
                                setQuickViewOpen(true);
                            }}
                        >
                            Quick View
                        </Button>
                    </div>
                }
                actions={[
                    <Button type="text" onClick={handleToggleFavorite} icon={isFavorite ? <HeartFilled style={{ color: 'red' }} /> : <HeartOutlined />} />,
                    <Button type="text" onClick={handleToggleCart} icon={<ShoppingCartOutlined style={{ color: isInCart ? '#52c41a' : undefined }} />} />
                ]}
            >
                <div onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                    <Text strong ellipsis style={{ display: 'block', marginBottom: 4 }}>{product.productDisplayName}</Text>
                    <Text type="secondary" style={{ fontSize: 16, fontWeight: 'bold' }}>{price} PLN</Text>
                </div>
            </Card>

            <Modal
                open={quickViewOpen}
                onCancel={() => setQuickViewOpen(false)}
                footer={null}
                width={650}
                centered
            >
                <div style={{ display: 'flex', gap: 24, paddingTop: 12 }}>
                    <img
                        src={imageUrl}
                        alt={product.productDisplayName}
                        onError={(e) => handleImgError(e, product.id)}
                        style={{ width: 250, height: 320, objectFit: 'cover', borderRadius: 8 }}
                    />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                            <Title level={4}>{product.productDisplayName}</Title>
                            <Title level={3} style={{ color: '#1677ff', marginTop: 0 }}>{price} PLN</Title>
                            <Space wrap style={{ marginBottom: 16 }}>
                                {product.baseColour && <Tag>{product.baseColour}</Tag>}
                                {product.fit && <Tag>{product.fit}</Tag>}
                                {product.material && <Tag>{product.material}</Tag>}
                            </Space>
                            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                                Available sizes: {product.sizes || 'S, M, L, XL'}
                            </Text>
                        </div>
                        <Space direction="vertical" style={{ width: '100%' }}>
                            <Button type="primary" block size="large" onClick={handleToggleCart}>
                                {isInCart ? "Remove from Cart" : "Add to Cart"}
                            </Button>
                            <Button block onClick={() => { setQuickViewOpen(false); navigate(`/product/${product.id}`); }}>
                                View Full Details
                            </Button>
                        </Space>
                    </div>
                </div>
            </Modal>
        </>
    );
}