import { Button, Card, Typography, Popover } from 'antd';
import { HeartOutlined, HeartFilled, ShoppingCartOutlined } from '@ant-design/icons';
import { useState, useEffect, useContext } from "react";
import { HappyProvider } from '@ant-design/happy-work-theme';
import { gql } from '@apollo/client';
import { useMutation } from "@apollo/client/react";
import { ThemeContext } from '../App.tsx';
import { QuickViewContent } from './QuickView.tsx';

const { Text } = Typography;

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

type ProductBoxProps = {
    product: any;
    initialIsFavorite?: boolean;
    initialIsInCart?: boolean;
}

export function ProductBox({ product, initialIsFavorite = false, initialIsInCart = false }: ProductBoxProps) {
    const [isHeartHovered, setIsHeartHovered] = useState(false);
    const [isFavourite, setIsFavourite] = useState(initialIsFavorite);

    const [isCartHovered, setIsCartHovered] = useState(false);
    const [isInCart, setIsInCart] = useState(initialIsInCart);

    const { isDarkMode } = useContext(ThemeContext);

    useEffect(() => setIsFavourite(initialIsFavorite), [initialIsFavorite]);
    useEffect(() => setIsInCart(initialIsInCart), [initialIsInCart]);

    const [toggleFavoriteMutation] = useMutation(TOGGLE_FAVORITE);
    const [toggleCartMutation] = useMutation(TOGGLE_CART);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const idString = String(product.id).padEnd(4, '0');
    const formattedPrice = `${idString.slice(0, 3)}.${idString.slice(3, 4)} zł`;

    const handleFavoriteClick = async () => {
        const newState = !isFavourite;
        setIsFavourite(newState);

        if (user) {
            await toggleFavoriteMutation({ variables: { userId: user.id, productId: product.id } });
        } else {
            let favs = JSON.parse(localStorage.getItem('guestFavorites') || '[]');
            if (newState) {
                if (!favs.find((p: any) => p.id === product.id)) favs.push(product);
            } else {
                favs = favs.filter((p: any) => p.id !== product.id);
            }
            localStorage.setItem('guestFavorites', JSON.stringify(favs));
        }
    };

    const handleCartClick = async () => {
        const newState = !isInCart;
        setIsInCart(newState);

        if (user) {
            await toggleCartMutation({ variables: { userId: user.id, productId: product.id } });
        } else {
            let cart = JSON.parse(localStorage.getItem('guestCart') || '[]');
            if (newState) {
                if (!cart.find((p: any) => p.id === product.id)) cart.push(product);
            } else {
                cart = cart.filter((p: any) => p.id !== product.id);
            }
            localStorage.setItem('guestCart', JSON.stringify(cart));
        }
    };

    return (
        <Popover
            content={<QuickViewContent product={product} />}
            trigger="hover"
            mouseEnterDelay={0.8}
            mouseLeaveDelay={0.1}
            placement="rightTop"
            styles={{ body: { padding: '14px', borderRadius: '12px' } }}
        >
            <Card
                hoverable
                style={{
                    width: 300,
                    margin: '10px',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    border: 'none',
                    background: isDarkMode ? '#222' : '#fff',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.06)'
                }}
                styles={{ body: { padding: '20px' } }}
                cover={
                    <div style={{ position: 'relative', display: 'flex' }}>
                        <img
                            alt={product.productDisplayName}
                            src={`/${product.id}.jpg`}
                            style={{
                                height: 400,
                                width: '100%',
                                objectFit: 'cover',
                                objectPosition: 'top',
                                display: 'block'
                            }}
                        />
                        <div style={{
                            position: "absolute",
                            top: 12,
                            right: 12,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px'
                        }}>
                            <HappyProvider>
                                <Button
                                    style={{
                                        backgroundColor: 'white',
                                        border: 'none',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        color: 'black',
                                        width: '38px',
                                        height: '38px'
                                    }}
                                    shape="circle"
                                    variant="solid"
                                    onMouseEnter={() => setIsHeartHovered(true)}
                                    onMouseLeave={() => setIsHeartHovered(false)}
                                    onClick={handleFavoriteClick}
                                    icon={isHeartHovered || isFavourite ?
                                        <HeartFilled style={{ color: "#ff4d4f", fontSize: '18px' }} /> :
                                        <HeartOutlined style={{ fontSize: '18px' }} />
                                    }
                                />
                            </HappyProvider>

                            <Button
                                style={{
                                    backgroundColor: 'white',
                                    border: 'none',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                    color: 'black',
                                    width: '38px',
                                    height: '38px'
                                }}
                                shape="circle"
                                variant="solid"
                                onMouseEnter={() => setIsCartHovered(true)}
                                onMouseLeave={() => setIsCartHovered(false)}
                                onClick={handleCartClick}
                                icon={<ShoppingCartOutlined style={{
                                    color: isCartHovered || isInCart ? "#52c41a" : "inherit",
                                    fontSize: "18px"
                                }} />}
                            />
                        </div>
                    </div>
                }
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <Text
                        style={{
                            fontSize: '15px',
                            fontWeight: 500,
                            color: isDarkMode ? 'white' : 'black',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            height: '44px'
                        }}
                        title={product.productDisplayName}
                    >
                        {product.productDisplayName}
                    </Text>
                    <Text type="danger" style={{ fontSize: '18px', fontWeight: 700 }}>
                        {formattedPrice}
                    </Text>
                </div>
            </Card>
        </Popover>
    );
}