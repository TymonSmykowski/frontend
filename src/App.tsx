import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { createContext, useContext, useState, useEffect } from "react";
import { UserOutlined, SmileFilled, ShoppingCartOutlined, HeartOutlined, GlobalOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Space, Typography, theme, Dropdown } from 'antd';
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

import { RegisterPage } from "./RegisterPage/RegisterPage.tsx";
import { LoginPage } from "./LoginPage/LoginPage.tsx";
import { SellPage } from "./SellPage/SellPage.tsx";
import { FavoritesPage } from "./FavoritesPage/FavoritesPage.tsx";
import { CartPage } from "./CartPage/CartPage.tsx";
import { ThemeButton } from "./Components/ThemeButton.tsx";
import { ProductBox } from "./Components/ProductBox.tsx";
import Search from "antd/es/input/Search";
import {AccountPage} from "./AccountPage/AccountPage.tsx";

const { Title } = Typography;

export const ThemeContext = createContext({
    isDarkMode: true,
    toggleTheme: () => {}
})

const GET_PRODUCTS = gql`
    query GetProducts($gender: [String], $masterCategory: String, $subCategory: String, $baseColour: String, $season: String, $searchTerm: String, $minPrice: Float, $maxPrice: Float, $sortOrder: String, $offset: Int, $limit: Int) {
        getProducts(gender: $gender, masterCategory: $masterCategory, subCategory: $subCategory, baseColour: $baseColour, season: $season, searchTerm: $searchTerm, minPrice: $minPrice, maxPrice: $maxPrice, sortOrder: $sortOrder, offset: $offset, limit: $limit) {
            id
            productDisplayName
        }
    }
`;

const GET_USER_FAVORITES = gql`
    query GetUserFavorites($userId: ID!) {
        getUserFavorites(userId: $userId) { id }
    }
`;

const GET_USER_CART = gql`
    query GetUserCart($userId: ID!) {
        getUserCart(userId: $userId) { id }
    }
`;

const PAGE_SIZE = 25;

function HomePage() {
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);

    const [showNavbar, setShowNavbar] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > lastScrollY && currentScrollY > 50) setShowNavbar(false);
            else if (currentScrollY < lastScrollY) setShowNavbar(true);
            setLastScrollY(currentScrollY);
        }
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    const [filters, setFilters] = useState({
        gender: null, masterCategory: null, subCategory: null, baseColour: null, season: null, searchTerm: null, minPrice: null, maxPrice: null
    });
    const [sortOrder, setSortOrder] = useState(null);

    const { loading, error, data, fetchMore, networkStatus } = useQuery(GET_PRODUCTS, {
        variables: { ...filters, sortOrder, offset: 0, limit: PAGE_SIZE },
        notifyOnNetworkStatusChange: true,
    });

    const { data: favData } = useQuery(GET_USER_FAVORITES, { variables: { userId: user?.id }, skip: !user });
    const { data: cartData } = useQuery(GET_USER_CART, { variables: { userId: user?.id }, skip: !user });

    const [guestFavs, setGuestFavs] = useState<any[]>([]);
    const [guestCart, setGuestCart] = useState<any[]>([]);

    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        if (data?.getProducts && data.getProducts.length < PAGE_SIZE) {
            setHasMore(false);
        } else {
            setHasMore(true);
        }
    }, [data, filters, sortOrder]);

    useEffect(() => {
        if (!user) {
            setGuestFavs(JSON.parse(localStorage.getItem('guestFavorites') || '[]'));
            setGuestCart(JSON.parse(localStorage.getItem('guestCart') || '[]'));
        }
    }, [user]);

    const favIds = user ? (favData?.getUserFavorites?.map((p: any) => p.id) || []) : guestFavs.map(p => p.id);
    const cartIds = user ? (cartData?.getUserCart?.map((p: any) => p.id) || []) : guestCart.map(p => p.id);

    const handleFilterChange = (key: string, value: any) => setFilters(prev => ({ ...prev, [key]: value }));
    const onSearch = (value: string) => handleFilterChange('searchTerm', value === "" ? null : value);
    const handleCategoryClick = (masterValue: string | null, subValue: string | null = null) => setFilters(prev => ({ ...prev, masterCategory: masterValue, subCategory: subValue }));

    const handleLoadMore = () => {
        if (!data) return;

        const currentLength = data.getProducts.length;

        fetchMore({
            variables: {
                offset: currentLength,
                limit: PAGE_SIZE
            },
            updateQuery: (prev, { fetchMoreResult }) => {
                if (!fetchMoreResult || fetchMoreResult.getProducts.length === 0) {
                    setHasMore(false);
                    return prev;
                }
                if (fetchMoreResult.getProducts.length < PAGE_SIZE) {
                    setHasMore(false);
                }
                return {
                    getProducts: [
                        ...prev.getProducts,
                        ...fetchMoreResult.getProducts
                    ]
                };
            }
        });
    };

    const categories = [
        { label: 'Apparel', value: 'Apparel', subcategories: [{label: 'Topwear (T-shirts, Hoodies)', value: 'Topwear'}, {label: 'Bottomwear (Pants, Shorts)', value: 'Bottomwear'}] },
        { label: 'Footwear', value: 'Footwear', subcategories: [{label: 'Shoes', value: 'Shoes'}, {label: 'Flip Flops', value: 'Flip Flops'}] },
        { label: 'Accessories', value: 'Accessories', subcategories: [{label: 'Bags & Backpacks', value: 'Bags'}, {label: 'Headwear', value: 'Headwear'}] }
    ];

    const colors = [
        { label: 'All colors', value: null }, { label: 'Blue', value: 'Blue' }, { label: 'Grey', value: 'Grey' }, { label: 'White', value: 'White' }, { label: 'Black', value: 'Black' }, { label: 'Silver', value: 'Silver' }, { label: 'Pink', value: 'Pink' }, { label: 'Brown', value: 'Brown' }, { label: 'Navy Blue', value: 'Navy Blue' }, { label: 'Red', value: 'Red' }, { label: 'Green', value: 'Green' }
    ];

    const seasons = [
        { label: 'All seasons', value: null }, { label: 'Spring', value: 'Spring' }, { label: 'Summer', value: 'Summer' }, { label: 'Fall', value: 'Fall' }, { label: 'Winter', value: 'Winter' }
    ];

    const priceRanges = [
        { label: 'All prices', min: null, max: null }, { label: 'Under 200 PLN', min: null, max: 200 }, { label: '200 - 300 PLN', min: 200, max: 300 }, { label: '400 - 500 PLN', min: 400, max: 500 }, { label: 'Over 500 PLN', min: 500, max: null }
    ];

    const getActivePriceLabel = () => {
        const active = priceRanges.find(p => p.min === filters.minPrice && p.max === filters.maxPrice);
        return active && active.label !== 'All prices' ? active.label : 'Price';
    };

    const sortOptions = [
        { label: 'Default', value: null }, { label: 'Price: Low to High', value: 'price_asc' }, { label: 'Price: High to Low', value: 'price_desc' }
    ];

    const getSortLabel = () => {
        const active = sortOptions.find(s => s.value === sortOrder);
        return active && active.value ? active.label : 'Sort by';
    };

    const isLoadingMore = networkStatus === 3;
    const isInitialLoading = networkStatus === 1;

    return (
        <div style={{ backgroundColor: isDarkMode ? '#141414' : '#f5f5f7', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, transition: 'transform 0.3s ease-in-out', transform: showNavbar ? 'translateY(0)' : 'translateY(-100%)', backgroundColor: isDarkMode ? '#1f1f1f' : '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', margin: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: '15px 40px', borderBottom: isDarkMode ? '1px solid #333' : '1px solid #f0f0f0' }}>
                    <Space style={{flex: 1}}>
                        <Button
                            size="large"
                            type={!filters.gender ? 'primary' : 'text'}
                            shape={!filters.gender ? 'round' : 'default'}
                            onClick={() => handleFilterChange('gender', null)}
                        >
                            All
                        </Button>
                        <Button
                            size="large"
                            type={filters.gender?.includes('Women') ? 'primary' : 'text'}
                            shape={filters.gender?.includes('Women') ? 'round' : 'default'}
                            onClick={() => handleFilterChange('gender', ['Women'])}
                        >
                            Women
                        </Button>
                        <Button
                            size="large"
                            type={filters.gender?.includes('Men') ? 'primary' : 'text'}
                            shape={filters.gender?.includes('Men') ? 'round' : 'default'}
                            onClick={() => handleFilterChange('gender', ['Men'])}
                        >
                            Men
                        </Button>
                        <Button
                            size="large"
                            type={filters.gender?.includes('Boys') ? 'primary' : 'text'}
                            shape={filters.gender?.includes('Boys') ? 'round' : 'default'}
                            onClick={() => handleFilterChange('gender', ['Boys', 'Girls'])}
                        >
                            Kids
                        </Button>
                        <Button size="large" type="default" shape="round" onClick={() => navigate('/sell-page')} style={{ marginLeft: '10px', borderColor: '#1677ff', color: '#1677ff' }}>
                            Sell
                        </Button>
                    </Space>
                    <div style={{fontSize: 40, color: isDarkMode ? 'white' : 'black', cursor: 'pointer'}} onClick={() => navigate('/')}>
                        <SmileFilled/>
                    </div>
                    <Space style={{flex: 1, justifyContent: "flex-end"}} size="middle">
                        <Search allowClear onSearch={onSearch} style={{ width: '250px' }} placeholder="Search products..."/>
                        <Button type="text" shape={"circle"} icon={<GlobalOutlined style={{ fontSize: '20px' }}/>} />
                        {user ? (
                            <Dropdown menu={{ items: [
                                    { key: 'account', label: 'My Account', onClick: () => navigate('/account') },
                                    { key: 'logout', label: 'Log out', onClick: () => {
                                            localStorage.removeItem('user');
                                            window.location.reload();
                                        }}
                                ]}} placement="bottomRight">
                                <Button type="primary" shape="circle" style={{ fontWeight: 'bold', width: '32px', height: '32px' }}>
                                    {user.username.charAt(0).toUpperCase()}
                                </Button>
                            </Dropdown>
                        ) : (
                            <Button type="text" shape="circle" onClick={() => navigate('/login')} icon={<UserOutlined style={{ fontSize: '20px' }}/>} />
                        )}
                        <Button type="text" shape={"circle"} onClick={() => navigate('/cart')} icon={<ShoppingCartOutlined style={{ fontSize: '20px' }}/>} />
                        <Button type="text" shape={"circle"} onClick={() => navigate('/favorites')} icon={<HeartOutlined style={{ fontSize: '20px' }}/>} />
                        <ThemeButton/>
                    </Space>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', padding: '15px 40px' }}>
                    <Button shape="round" type={filters.masterCategory === null ? 'primary' : 'default'} onClick={() => handleCategoryClick(null, null)}>All</Button>

                    {categories.map((cat) => {
                        const menuItems = cat.subcategories ? cat.subcategories.map(sub => ({ key: sub.value, label: sub.label, onClick: () => handleCategoryClick(cat.value, sub.value) })) : undefined;
                        const button = <Button shape="round" type={filters.masterCategory === cat.value ? 'primary' : 'default'} onClick={() => handleCategoryClick(cat.value, null)}>{cat.label}</Button>;
                        if (menuItems) return <Dropdown key={cat.label} menu={{items: menuItems}} placement="bottom">{button}</Dropdown>;
                        return <div key={cat.label}>{button}</div>;
                    })}

                    <div style={{ borderLeft: isDarkMode ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(0,0,0,0.1)', height: '24px', margin: '0 10px' }}></div>

                    <Dropdown placement="bottom" menu={{ items: colors.map(c => ({ key: c.value || 'all-colors', label: c.label, onClick: () => handleFilterChange('baseColour', c.value) })) }}>
                        <Button shape="round" type={filters.baseColour ? 'primary' : 'default'}>{filters.baseColour ? colors.find(c => c.value === filters.baseColour)?.label : 'Color'}</Button>
                    </Dropdown>

                    <Dropdown placement="bottom" menu={{ items: seasons.map(s => ({ key: s.value || 'all-seasons', label: s.label, onClick: () => handleFilterChange('season', s.value) })) }}>
                        <Button shape="round" type={filters.season ? 'primary' : 'default'}>{filters.season ? seasons.find(s => s.value === filters.season)?.label : 'Season'}</Button>
                    </Dropdown>

                    <Dropdown placement="bottom" menu={{ items: priceRanges.map((p, index) => ({ key: `price-${index}`, label: p.label, onClick: () => { handleFilterChange('minPrice', p.min); handleFilterChange('maxPrice', p.max); } })) }}>
                        <Button shape="round" type={(filters.minPrice !== null || filters.maxPrice !== null) ? 'primary' : 'default'}>{getActivePriceLabel()}</Button>
                    </Dropdown>

                    {(filters.baseColour || filters.season || filters.minPrice !== null || filters.maxPrice !== null || sortOrder) && (
                        <Button type="text" size="small" style={{ color: isDarkMode ? '#ff4d4f' : '#cf1322' }} onClick={() => { handleFilterChange('baseColour', null); handleFilterChange('season', null); handleFilterChange('minPrice', null); handleFilterChange('maxPrice', null); setSortOrder(null); }}>
                            Clear
                        </Button>
                    )}

                    <div style={{ marginLeft: 'auto' }}>
                        <Dropdown placement="bottomRight" menu={{ items: sortOptions.map(s => ({ key: s.value || 'default-sort', label: s.label, onClick: () => setSortOrder(s.value as any) })) }}>
                            <Button shape="round" type={sortOrder ? 'primary' : 'default'}>{getSortLabel()}</Button>
                        </Dropdown>
                    </div>
                </div>
            </div>

            <div style={{ flex: 1, paddingTop: '160px', paddingBottom: '60px', maxWidth: '1400px', margin: '0 auto', width: '100%', paddingLeft: '40px', paddingRight: '40px' }}>
                <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '24px',
                    padding: '70px 40px',
                    textAlign: 'center',
                    marginBottom: '50px',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
                }}>
                    <Title style={{ color: 'white', fontSize: '3.5rem', margin: 0, fontWeight: 800, letterSpacing: '-1px' }}>
                        New Collection
                    </Title>
                    <Typography.Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.25rem', display: 'block', marginTop: '16px' }}>
                        Discover the latest trends and find your unique style for this season.
                    </Typography.Text>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <Title level={3} style={{ margin: 0 }}>Recommended for You</Title>
                    <Typography.Text type="secondary" style={{ fontSize: '1.1rem' }}>
                        {data?.getProducts?.length || 0} products loaded
                    </Typography.Text>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px' }}>
                    {isInitialLoading && <div style={{ padding: '100px', textAlign: 'center', width: '100%' }}><Title level={4}>Loading...</Title></div>}
                    {error && <div style={{ padding: '100px', textAlign: 'center', width: '100%' }}><Title level={4} type="danger">An error occurred</Title></div>}

                    {!isInitialLoading && !error && data?.getProducts?.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '100px 20px', width: '100%' }}>
                            <SmileFilled style={{ fontSize: '64px', color: isDarkMode ? '#444' : '#ddd', marginBottom: '20px' }} />
                            <Title level={4} type="secondary">No products match your criteria</Title>
                            <Button type="primary" size="large" onClick={() => {
                                setFilters({gender: null, masterCategory: null, subCategory: null, baseColour: null, season: null, searchTerm: null, minPrice: null, maxPrice: null});
                                setSortOrder(null);
                            }} style={{ marginTop: '20px', borderRadius: '8px' }}>
                                Clear filters
                            </Button>
                        </div>
                    )}

                    {data?.getProducts?.map((product: any) => (
                        <ProductBox key={product.id} product={product} initialIsFavorite={favIds.includes(product.id)} initialIsInCart={cartIds.includes(product.id)} />
                    ))}
                </div>

                {!isInitialLoading && hasMore && data?.getProducts?.length > 0 && (
                    <div style={{ textAlign: 'center', marginTop: '40px' }}>
                        <Button
                            type="primary"
                            size="large"
                            shape="round"
                            loading={isLoadingMore}
                            onClick={handleLoadMore}
                            style={{ padding: '0 40px', height: '48px', fontSize: '16px' }}
                        >
                            Load More
                        </Button>
                    </div>
                )}
            </div>

            <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                borderTop: isDarkMode ? '1px solid #2a2a2a' : '1px solid #e8e8e8',
                color: isDarkMode ? '#888' : '#aaa',
                backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff'
            }}>
                <Typography.Text type="secondary">
                    © 2026 Your Store. All rights reserved. Designed and built with attention to detail.
                </Typography.Text>
            </div>
        </div>
    );
}

function App() {
    const [isDarkMode, setIsDarkMode] = useState(true);
    const toggleTheme = () => setIsDarkMode(!isDarkMode);

    return (
        <ThemeContext.Provider value={{isDarkMode, toggleTheme}}>
            <ConfigProvider theme={{ algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<HomePage/>}/>
                        <Route path="/login" element={<LoginPage/>}/>
                        <Route path='/sell-page' element={<SellPage/>}/>
                        <Route path='/register' element={<RegisterPage/>}/>
                        <Route path='/favorites' element={<FavoritesPage/>}/>
                        <Route path='/cart' element={<CartPage/>}/>
                        <Route path='/account' element={<AccountPage/>}/>
                    </Routes>
                </BrowserRouter>
            </ConfigProvider>
        </ThemeContext.Provider>
    );
}

export default App;