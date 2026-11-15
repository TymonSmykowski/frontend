import { Typography, Button } from 'antd';
import { ArrowLeftOutlined, SmileFilled } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { gql } from '@apollo/client';
import { ProductBox } from '../Components/ProductBox.tsx';
import { useContext, useState, useEffect } from 'react';
import { ThemeContext } from '../App.tsx';
import { useQuery } from "@apollo/client/react";

const { Title, Text } = Typography;

const GET_USER_FAVORITES = gql`
    query GetUserFavorites($userId: ID!) {
        getUserFavorites(userId: $userId) { id productDisplayName }
    }
`;

const GET_USER_CART = gql`
    query GetUserCart($userId: ID!) {
        getUserCart(userId: $userId) { id }
    }
`;

export function FavoritesPage() {
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const { loading, error, data } = useQuery(GET_USER_FAVORITES, { variables: { userId: user?.id }, skip: !user, fetchPolicy: 'network-only' });
    const { data: cartData } = useQuery(GET_USER_CART, { variables: { userId: user?.id }, skip: !user, fetchPolicy: 'network-only' });

    const [guestFavs, setGuestFavs] = useState<any[]>([]);
    const [guestCart, setGuestCart] = useState<any[]>([]);

    useEffect(() => {
        if (!user) {
            setGuestFavs(JSON.parse(localStorage.getItem('guestFavorites') || '[]'));
            setGuestCart(JSON.parse(localStorage.getItem('guestCart') || '[]'));
        }
    }, [user]);

    const favItems = user ? (data?.getUserFavorites || []) : guestFavs;
    const cartIds = user ? (cartData?.getUserCart?.map((p: any) => p.id) || []) : guestCart.map(p => p.id);

    return (
        <div style={{ backgroundColor: isDarkMode ? '#141414' : '#f5f5f7', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, maxWidth: '1450px', margin: '0 auto', width: '100%', paddingTop: '40px', paddingBottom: '60px', paddingLeft: '40px', paddingRight: '40px' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 30, borderRadius: '8px' }}>
                    Back to store
                </Button>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <Title level={2} style={{ color: isDarkMode ? 'white' : 'black', margin: 0 }}>Your Wishlist</Title>
                    <Text type="secondary" style={{ fontSize: '1.1rem' }}>{favItems.length} items</Text>
                </div>

                {loading && <div style={{ padding: '100px', textAlign: 'center', width: '100%' }}><Title level={4}>Loading...</Title></div>}
                {error && <div style={{ padding: '100px', textAlign: 'center', width: '100%' }}><Title level={4} type="danger">An error occurred while fetching favorites!</Title></div>}

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start', gap: '24px' }}>
                    {favItems.map((product: any) => (
                        <ProductBox key={product.id} product={product} initialIsFavorite={true} initialIsInCart={cartIds.includes(product.id)} />
                    ))}

                    {favItems.length === 0 && !loading && (
                        <div style={{ textAlign: 'center', padding: '100px 20px', width: '100%' }}>
                            <SmileFilled style={{ fontSize: '64px', color: isDarkMode ? '#444' : '#ddd', marginBottom: '20px' }} />
                            <Title level={4} type="secondary">Your wishlist is empty</Title>
                            <Button type="primary" size="large" onClick={() => navigate('/')} style={{ marginTop: '20px', borderRadius: '8px' }}>
                                Explore products
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}