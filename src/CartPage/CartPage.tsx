import { Typography, Button } from 'antd';
import { ArrowLeftOutlined, SmileFilled } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { gql } from '@apollo/client';
import { ProductBox } from '../Components/ProductBox.tsx';
import { useContext, useState, useEffect } from 'react';
import { ThemeContext } from '../App.tsx';
import { useQuery } from "@apollo/client/react";

const { Title, Text } = Typography;

const GET_USER_CART = gql`
    query GetUserCart($userId: ID!) {
        getUserCart(userId: $userId) { id productDisplayName }
    }
`;

const GET_USER_FAVORITES = gql`
    query GetUserFavorites($userId: ID!) {
        getUserFavorites(userId: $userId) { id }
    }
`;

export function CartPage() {
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const { loading, error, data } = useQuery(GET_USER_CART, { variables: { userId: user?.id }, skip: !user, fetchPolicy: 'network-only' });
    const { data: favData } = useQuery(GET_USER_FAVORITES, { variables: { userId: user?.id }, skip: !user, fetchPolicy: 'network-only' });

    const [guestCart, setGuestCart] = useState<any[]>([]);
    const [guestFavs, setGuestFavs] = useState<any[]>([]);

    useEffect(() => {
        if (!user) {
            setGuestCart(JSON.parse(localStorage.getItem('guestCart') || '[]'));
            setGuestFavs(JSON.parse(localStorage.getItem('guestFavorites') || '[]'));
        }
    }, [user]);

    const cartItems = user ? (data?.getUserCart || []) : guestCart;
    const favIds = user ? (favData?.getUserFavorites?.map((p: any) => p.id) || []) : guestFavs.map(p => p.id);

    const totalPrice = cartItems.reduce((sum: number, item: any) => sum + (Number(item.id) / 10), 0);

    return (
        <div style={{ backgroundColor: isDarkMode ? '#141414' : '#f5f5f7', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, maxWidth: '1450px', margin: '0 auto', width: '100%', paddingTop: '40px', paddingBottom: '60px', paddingLeft: '40px', paddingRight: '40px' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 30, borderRadius: '8px' }}>
                    Back to store
                </Button>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <Title level={2} style={{ color: isDarkMode ? 'white' : 'black', margin: 0 }}>Shopping Cart</Title>
                    <Text type="secondary" style={{ fontSize: '1.1rem' }}>{cartItems.length} items</Text>
                </div>

                {loading && <div style={{ padding: '100px', textAlign: 'center', width: '100%' }}><Title level={4}>Loading...</Title></div>}
                {error && <div style={{ padding: '100px', textAlign: 'center', width: '100%' }}><Title level={4} type="danger">An error occurred while fetching your cart!</Title></div>}

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start', gap: '24px' }}>
                    {cartItems.map((product: any) => (
                        <ProductBox key={product.id} product={product} initialIsFavorite={favIds.includes(product.id)} initialIsInCart={true} />
                    ))}

                    {cartItems.length === 0 && !loading && (
                        <div style={{ textAlign: 'center', padding: '100px 20px', width: '100%' }}>
                            <SmileFilled style={{ fontSize: '64px', color: isDarkMode ? '#444' : '#ddd', marginBottom: '20px' }} />
                            <Title level={4} type="secondary">Your cart is empty</Title>
                            <Button type="primary" size="large" onClick={() => navigate('/')} style={{ marginTop: '20px', borderRadius: '8px' }}>
                                Continue shopping
                            </Button>
                        </div>
                    )}
                </div>

                {cartItems.length > 0 && (
                    <div style={{
                        marginTop: 50,
                        padding: 30,
                        backgroundColor: isDarkMode ? '#1f1f1f' : '#ffffff',
                        borderRadius: '16px',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <Title level={3} style={{ color: isDarkMode ? 'white' : 'black', margin: 0 }}>
                            Total: <Text type="danger" style={{ fontWeight: 800 }}>{totalPrice.toFixed(1)} PLN</Text>
                        </Title>
                        <Button type="primary" size="large" style={{ borderRadius: '8px', padding: '0 40px' }}>
                            Checkout
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}