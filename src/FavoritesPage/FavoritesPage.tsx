import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { gql } from "@apollo/client";
import { Button, Card, Typography, List, message } from "antd";
import { ArrowLeftOutlined, DeleteOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { ThemeContext } from "../App.tsx";
import { useQuery, useMutation } from "@apollo/client/react";

const { Title } = Typography;

const GET_USER_FAVORITES = gql`
    query GetUserFavorites($userId: ID!) {
        getUserFavorites(userId: $userId) {
            id
            productDisplayName
        }
    }
`;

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
        target.src = `https://placehold.co/100x100?text=${id}`;
    }
};

export function FavoritesPage() {
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const { data, refetch } = useQuery(GET_USER_FAVORITES, { variables: { userId: user?.id }, skip: !user, fetchPolicy: 'network-only' });
    const [toggleFavorite] = useMutation(TOGGLE_FAVORITE);
    const [toggleCart] = useMutation(TOGGLE_CART);

    const [guestFavs, setGuestFavs] = useState<any[]>([]);

    useEffect(() => {
        if (!user) {
            setGuestFavs(JSON.parse(localStorage.getItem('guestFavorites') || '[]'));
        }
    }, [user]);

    const items = user ? (data?.getUserFavorites || []) : guestFavs;
    const total = items.reduce((sum: number, item: any) => sum + Number(item.id) / 10, 0);

    const handleRemove = async (productId: string) => {
        if (user) {
            await toggleFavorite({ variables: { userId: user.id, productId } });
            await refetch();
        } else {
            const updated = guestFavs.filter(p => p.id !== productId);
            setGuestFavs(updated);
            localStorage.setItem('guestFavorites', JSON.stringify(updated));
        }
        window.dispatchEvent(new Event('storeUpdated'));
        message.info("Removed from favorites");
    };

    const handleMoveToCart = async (product: any) => {
        if (user) {
            await toggleCart({ variables: { userId: user.id, productId: product.id } });
            await toggleFavorite({ variables: { userId: user.id, productId: product.id } });
            await refetch();
        } else {
            const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
            if (!guestCart.some((p: any) => p.id === product.id)) {
                localStorage.setItem('guestCart', JSON.stringify([...guestCart, product]));
            }
            const updatedFavs = guestFavs.filter(p => p.id !== product.id);
            setGuestFavs(updatedFavs);
            localStorage.setItem('guestFavorites', JSON.stringify(updatedFavs));
        }
        window.dispatchEvent(new Event('storeUpdated'));
        message.success("Moved to cart");
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: isDarkMode ? '#141414' : '#f5f5f7', padding: '40px 20px' }}>
            <div style={{ maxWidth: 900, margin: '0 auto' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 20 }}>
                    Back to Store
                </Button>
                <Card style={{ borderRadius: 16 }}>
                    <Title level={2}>Your Wishlist</Title>
                    <List
                        dataSource={items}
                        locale={{ emptyText: "Your wishlist is empty" }}
                        renderItem={(item: any) => (
                            <List.Item
                                actions={[
                                    <Button icon={<ShoppingCartOutlined />} onClick={() => handleMoveToCart(item)}>Move to Cart</Button>,
                                    <Button danger icon={<DeleteOutlined />} onClick={() => handleRemove(item.id)}>Remove</Button>
                                ]}
                            >
                                <List.Item.Meta
                                    avatar={
                                        <img
                                            src={`/public/${item.id}.jpg`}
                                            alt=""
                                            onError={(e) => handleImgError(e, item.id)}
                                            style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 8 }}
                                        />
                                    }
                                    title={item.productDisplayName}
                                    description={`${(Number(item.id) / 10).toFixed(2)} PLN`}
                                />
                            </List.Item>
                        )}
                    />
                    {items.length > 0 && (
                        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Title level={3} style={{ margin: 0 }}>Total value: {total.toFixed(2)} PLN</Title>
                            <Button type="primary" size="large" shape="round" onClick={() => navigate('/cart')}>
                                Go to Cart
                            </Button>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}