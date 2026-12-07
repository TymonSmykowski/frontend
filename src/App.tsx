import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { createContext, useContext, useState, useEffect } from "react";
import { UserOutlined, SmileFilled, ShoppingCartOutlined, HeartOutlined, GlobalOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Space, Typography, theme, Dropdown, Badge, Select, Popover, InputNumber } from 'antd';
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

import { RegisterPage } from "./RegisterPage/RegisterPage.tsx";
import { LoginPage } from "./LoginPage/LoginPage.tsx";
import { SellPage } from "./SellPage/SellPage.tsx";
import { FavoritesPage } from "./FavoritesPage/FavoritesPage.tsx";
import { CartPage } from "./CartPage/CartPage.tsx";
import { ThemeButton } from "./Components/ThemeButton.tsx";
import { ProductBox } from "./Components/ProductBox.tsx";
import { AccountPage } from "./AccountPage/AccountPage.tsx";
import { ProductDetailsPage } from "./ProductDetailsPage/ProductDetailsPage.tsx";
import { CheckoutPage } from "./CheckoutPage/CheckoutPage.tsx";
import Search from "antd/es/input/Search";

const { Title } = Typography;

export const ThemeContext = createContext({
    isDarkMode: true,
    toggleTheme: () => {}
});

export const LanguageContext = createContext({
    lang: 'en',
    toggleLang: () => {}
});

const GET_PRODUCTS = gql`
    query GetProducts($gender: [String], $masterCategory: String, $subCategory: String, $baseColour: [String], $shade: String, $season: String, $material: String, $fit: String, $size: String, $searchTerm: String, $minPrice: Float, $maxPrice: Float, $sortOrder: String, $offset: Int, $limit: Int) {
        getProducts(gender: $gender, masterCategory: $masterCategory, subCategory: $subCategory, baseColour: $baseColour, shade: $shade, season: $season, material: $material, fit: $fit, size: $size, searchTerm: $searchTerm, minPrice: $minPrice, maxPrice: $maxPrice, sortOrder: $sortOrder, offset: $offset, limit: $limit) {
            id
            productDisplayName
            baseColour
            material
            fit
            sizes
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
    const { lang, toggleLang } = useContext(LanguageContext);

    const [showNavbar, setShowNavbar] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    const [user, setUser] = useState<any>(() => {
        const u = localStorage.getItem('user');
        return u ? JSON.parse(u) : null;
    });

    useEffect(() => {
        const handleUserUpdate = () => {
            const u = localStorage.getItem('user');
            setUser(u ? JSON.parse(u) : null);
        };
        window.addEventListener('userUpdated', handleUserUpdate);
        return () => window.removeEventListener('userUpdated', handleUserUpdate);
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > lastScrollY && currentScrollY > 50) setShowNavbar(false);
            else if (currentScrollY < lastScrollY) setShowNavbar(true);
            setLastScrollY(currentScrollY);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    const [filters, setFilters] = useState({
        gender: null as string[] | null,
        masterCategory: null as string | null,
        subCategory: null as string | null,
        baseColour: [] as string[],
        shade: null as string | null,
        season: null as string | null,
        material: null as string | null,
        fit: null as string | null,
        size: null as string | null,
        searchTerm: null as string | null,
        minPrice: null as number | null,
        maxPrice: null as number | null
    });
    const [sortOrder, setSortOrder] = useState(null as string | null);

    const queryVariables = {
        ...filters,
        baseColour: filters.baseColour.length > 0 ? filters.baseColour : null,
        sortOrder,
        offset: 0,
        limit: PAGE_SIZE
    };

    const { error, data, fetchMore, networkStatus } = useQuery(GET_PRODUCTS, {
        variables: queryVariables,
        notifyOnNetworkStatusChange: true
    });

    const { data: favData, refetch: refetchFavs } = useQuery(GET_USER_FAVORITES, { variables: { userId: user?.id }, skip: !user });
    const { data: cartData, refetch: refetchCart } = useQuery(GET_USER_CART, { variables: { userId: user?.id }, skip: !user });

    const [guestFavs, setGuestFavs] = useState<any[]>(() => JSON.parse(localStorage.getItem('guestFavorites') || '[]'));
    const [guestCart, setGuestCart] = useState<any[]>(() => JSON.parse(localStorage.getItem('guestCart') || '[]'));
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        const handleStoreUpdate = () => {
            if (user) {
                refetchFavs();
                refetchCart();
            } else {
                setGuestFavs(JSON.parse(localStorage.getItem('guestFavorites') || '[]'));
                setGuestCart(JSON.parse(localStorage.getItem('guestCart') || '[]'));
            }
        };
        window.addEventListener('storeUpdated', handleStoreUpdate);
        return () => window.removeEventListener('storeUpdated', handleStoreUpdate);
    }, [user, refetchFavs, refetchCart]);

    useEffect(() => {
        if (data?.getProducts && data.getProducts.length < PAGE_SIZE) {
            setHasMore(false);
        } else {
            setHasMore(true);
        }
    }, [data, filters, sortOrder]);

    const favIds = user ? (favData?.getUserFavorites?.map((p: any) => p.id) || []) : guestFavs.map(p => p.id);
    const cartIds = user ? (cartData?.getUserCart?.map((p: any) => p.id) || []) : guestCart.map(p => p.id);

    const handleFilterChange = (key: string, value: any) => setFilters(prev => ({ ...prev, [key]: value }));
    const onSearch = (value: string) => handleFilterChange('searchTerm', value === "" ? null : value);
    const handleCategoryClick = (masterValue: string | null, subValue: string | null = null) => setFilters(prev => ({ ...prev, masterCategory: masterValue, subCategory: subValue }));

    const handleLoadMore = () => {
        if (!data) return;
        const currentLength = data.getProducts.length;
        fetchMore({
            variables: { offset: currentLength, limit: PAGE_SIZE },
            updateQuery: (prev, { fetchMoreResult }) => {
                if (!fetchMoreResult || fetchMoreResult.getProducts.length === 0) {
                    setHasMore(false);
                    return prev;
                }
                if (fetchMoreResult.getProducts.length < PAGE_SIZE) {
                    setHasMore(false);
                }
                return {
                    getProducts: [...prev.getProducts, ...fetchMoreResult.getProducts]
                };
            }
        });
    };

    const categories = [
        { label: lang === 'pl' ? 'Odzież' : 'Apparel', value: 'Apparel', subcategories: [{ label: lang === 'pl' ? 'Góra (Koszulki, Bluzy)' : 'Topwear', value: 'Topwear' }, { label: lang === 'pl' ? 'Dół (Spodnie, Szorty)' : 'Bottomwear', value: 'Bottomwear' }] },
        { label: lang === 'pl' ? 'Obuwie' : 'Footwear', value: 'Footwear', subcategories: [{ label: lang === 'pl' ? 'Buty' : 'Shoes', value: 'Shoes' }, { label: lang === 'pl' ? 'Klapki' : 'Flip Flops', value: 'Flip Flops' }] },
        { label: lang === 'pl' ? 'Akcesoria' : 'Accessories', value: 'Accessories', subcategories: [{ label: lang === 'pl' ? 'Torby i plecaki' : 'Bags', value: 'Bags' }, { label: lang === 'pl' ? 'Nakrycia głowy' : 'Headwear', value: 'Headwear' }] }
    ];

    const colorOptions = [
        { label: 'Black', value: 'Black' },
        { label: 'White', value: 'White' },
        { label: 'Blue', value: 'Blue' },
        { label: 'Navy Blue', value: 'Navy Blue' },
        { label: 'Grey', value: 'Grey' },
        { label: 'Red', value: 'Red' },
        { label: 'Green', value: 'Green' },
        { label: 'Pink', value: 'Pink' },
        { label: 'Brown', value: 'Brown' }
    ];

    const shades = [
        { label: lang === 'pl' ? 'Wszystkie odcienie' : 'All shades', value: null },
        { label: lang === 'pl' ? 'Ciemne' : 'Dark', value: 'Dark' },
        { label: lang === 'pl' ? 'Jasne' : 'Light', value: 'Light' }
    ];

    const seasons = [
        { label: lang === 'pl' ? 'Wszystkie sezony' : 'All seasons', value: null },
        { label: 'Spring', value: 'Spring' },
        { label: 'Summer', value: 'Summer' },
        { label: 'Fall', value: 'Fall' },
        { label: 'Winter', value: 'Winter' }
    ];

    const sizes = [
        { label: lang === 'pl' ? 'Wszystkie rozmiary' : 'All sizes', value: null },
        { label: 'XS', value: 'XS' },
        { label: 'S', value: 'S' },
        { label: 'M', value: 'M' },
        { label: 'L', value: 'L' },
        { label: 'XL', value: 'XL' }
    ];

    const fits = [
        { label: lang === 'pl' ? 'Wszystkie kroje' : 'All fits', value: null },
        { label: 'Regular', value: 'Regular' },
        { label: 'Slim', value: 'Slim' },
        { label: 'Oversize', value: 'Oversize' }
    ];

    const materials = [
        { label: lang === 'pl' ? 'Wszystkie materiały' : 'All materials', value: null },
        { label: 'Cotton', value: 'Cotton' },
        { label: 'Polyester', value: 'Polyester' },
        { label: 'Wool', value: 'Wool' },
        { label: 'Linen', value: 'Linen' }
    ];

    const sortOptions = [
        { label: lang === 'pl' ? 'Domyślnie' : 'Default', value: null },
        { label: lang === 'pl' ? 'Cena: rosnąco' : 'Price: Low to High', value: 'price_asc' },
        { label: lang === 'pl' ? 'Cena: malejąco' : 'Price: High to Low', value: 'price_desc' }
    ];

    const priceContent = (
        <div style={{ width: 240, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Space>
                <InputNumber
                    placeholder="Min"
                    min={0}
                    value={filters.minPrice}
                    onChange={(val) => handleFilterChange('minPrice', val)}
                    style={{ width: 105 }}
                />
                <span>-</span>
                <InputNumber
                    placeholder="Max"
                    min={0}
                    value={filters.maxPrice}
                    onChange={(val) => handleFilterChange('maxPrice', val)}
                    style={{ width: 105 }}
                />
            </Space>
            <Space wrap>
                <Button size="small" onClick={() => { handleFilterChange('minPrice', null); handleFilterChange('maxPrice', 100); }}>0 - 100</Button>
                <Button size="small" onClick={() => { handleFilterChange('minPrice', 100); handleFilterChange('maxPrice', 200); }}>100 - 200</Button>
                <Button size="small" onClick={() => { handleFilterChange('minPrice', 200); handleFilterChange('maxPrice', 300); }}>200 - 300</Button>
                <Button size="small" onClick={() => { handleFilterChange('minPrice', 300); handleFilterChange('maxPrice', null); }}>300+</Button>
                <Button size="small" danger onClick={() => { handleFilterChange('minPrice', null); handleFilterChange('maxPrice', null); }}>Reset</Button>
            </Space>
        </div>
    );

    const hasActiveFilters = Boolean(
        filters.gender ||
        filters.masterCategory ||
        filters.baseColour.length > 0 ||
        filters.shade ||
        filters.season ||
        filters.size ||
        filters.fit ||
        filters.material ||
        filters.minPrice !== null ||
        filters.maxPrice !== null ||
        sortOrder
    );

    const avatarLetter = user
        ? ((user.first_name && user.first_name.trim().length > 0 ? user.first_name.trim() : user.username).charAt(0).toUpperCase())
        : '';

    const isLoadingMore = networkStatus === 3;
    const isInitialLoading = networkStatus === 1;

    return (
        <div style={{ backgroundColor: isDarkMode ? '#141414' : '#f5f5f7', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, transition: 'transform 0.3s ease-in-out', transform: showNavbar ? 'translateY(0)' : 'translateY(-100%)', backgroundColor: isDarkMode ? '#1f1f1f' : '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: '12px', padding: '12px 24px', borderBottom: isDarkMode ? '1px solid #333' : '1px solid #f0f0f0' }}>
                    <Space wrap style={{ flex: 1 }}>
                        <Button size="large" type={!filters.gender ? 'primary' : 'text'} shape={!filters.gender ? 'round' : 'default'} onClick={() => handleFilterChange('gender', null)}>{lang === 'pl' ? 'Wszystko' : 'All'}</Button>
                        <Button size="large" type={filters.gender?.includes('Women') ? 'primary' : 'text'} shape={filters.gender?.includes('Women') ? 'round' : 'default'} onClick={() => handleFilterChange('gender', ['Women'])}>{lang === 'pl' ? 'Kobiety' : 'Women'}</Button>
                        <Button size="large" type={filters.gender?.includes('Men') ? 'primary' : 'text'} shape={filters.gender?.includes('Men') ? 'round' : 'default'} onClick={() => handleFilterChange('gender', ['Men'])}>{lang === 'pl' ? 'Mężczyźni' : 'Men'}</Button>
                        <Button size="large" type={filters.gender?.includes('Boys') ? 'primary' : 'text'} shape={filters.gender?.includes('Boys') ? 'round' : 'default'} onClick={() => handleFilterChange('gender', ['Boys', 'Girls'])}>{lang === 'pl' ? 'Dzieci' : 'Kids'}</Button>
                    </Space>

                    <div style={{ fontSize: 36, color: isDarkMode ? 'white' : 'black', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => navigate('/')}>
                        <SmileFilled />
                    </div>

                    <Space wrap size="middle" style={{ flex: 1, justifyContent: "flex-end" }}>
                        <Search allowClear onSearch={onSearch} style={{ width: '210px' }} placeholder={lang === 'pl' ? 'Szukaj...' : 'Search products...'} />
                        <Button type="text" shape="round" onClick={toggleLang} icon={<GlobalOutlined style={{ fontSize: '18px' }} />}>
                            {lang.toUpperCase()}
                        </Button>
                        {user ? (
                            <Dropdown menu={{
                                items: [
                                    { key: 'account', label: lang === 'pl' ? 'Moje konto i zamówienia' : 'My Account & Orders', onClick: () => navigate('/account') },
                                    {
                                        key: 'logout', label: lang === 'pl' ? 'Wyloguj' : 'Log out', onClick: () => {
                                            localStorage.removeItem('user');
                                            window.location.reload();
                                        }
                                    }
                                ]
                            }} placement="bottomRight">
                                <Button type="primary" shape="circle" style={{ fontWeight: 'bold', width: '34px', height: '34px' }}>
                                    {avatarLetter}
                                </Button>
                            </Dropdown>
                        ) : (
                            <Button type="text" shape="circle" onClick={() => navigate('/login')} icon={<UserOutlined style={{ fontSize: '20px' }} />} />
                        )}
                        <Badge count={cartIds.length} size="small">
                            <Button type="text" shape="circle" onClick={() => navigate('/cart')} icon={<ShoppingCartOutlined style={{ fontSize: '20px' }} />} />
                        </Badge>
                        <Badge count={favIds.length} size="small">
                            <Button type="text" shape="circle" onClick={() => navigate('/favorites')} icon={<HeartOutlined style={{ fontSize: '20px' }} />} />
                        </Badge>
                        <ThemeButton />
                    </Space>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', padding: '12px 24px' }}>
                    <Button shape="round" type={filters.masterCategory === null ? 'primary' : 'default'} onClick={() => handleCategoryClick(null, null)}>{lang === 'pl' ? 'Wszystkie' : 'All'}</Button>
                    {categories.map((cat) => {
                        const menuItems = cat.subcategories.map(sub => ({ key: sub.value, label: sub.label, onClick: () => handleCategoryClick(cat.value, sub.value) }));
                        return (
                            <Dropdown key={cat.label} menu={{ items: menuItems }} placement="bottom">
                                <Button shape="round" type={filters.masterCategory === cat.value ? 'primary' : 'default'} onClick={() => handleCategoryClick(cat.value, null)}>{cat.label}</Button>
                            </Dropdown>
                        );
                    })}

                    <div style={{ borderLeft: isDarkMode ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(0,0,0,0.1)', height: '24px', margin: '0 6px' }} />

                    <Dropdown placement="bottom" menu={{ items: sizes.map(s => ({ key: s.value || 'all-s', label: s.label, onClick: () => handleFilterChange('size', s.value) })) }}>
                        <Button shape="round" type={filters.size ? 'primary' : 'default'}>{filters.size || (lang === 'pl' ? 'Rozmiar' : 'Size')}</Button>
                    </Dropdown>

                    <Dropdown placement="bottom" menu={{ items: fits.map(f => ({ key: f.value || 'all-f', label: f.label, onClick: () => handleFilterChange('fit', f.value) })) }}>
                        <Button shape="round" type={filters.fit ? 'primary' : 'default'}>{filters.fit || (lang === 'pl' ? 'Krój' : 'Fit')}</Button>
                    </Dropdown>

                    <Select
                        mode="multiple"
                        allowClear
                        maxTagCount="responsive"
                        placeholder={lang === 'pl' ? 'Kolor' : 'Color'}
                        value={filters.baseColour}
                        onChange={(vals) => handleFilterChange('baseColour', vals)}
                        options={colorOptions}
                        style={{ minWidth: 135 }}
                    />

                    <Dropdown placement="bottom" menu={{ items: shades.map(sh => ({ key: sh.value || 'all-sh', label: sh.label, onClick: () => handleFilterChange('shade', sh.value) })) }}>
                        <Button shape="round" type={filters.shade ? 'primary' : 'default'}>{filters.shade || (lang === 'pl' ? 'Odcień' : 'Shade')}</Button>
                    </Dropdown>

                    <Dropdown placement="bottom" menu={{ items: materials.map(m => ({ key: m.value || 'all-m', label: m.label, onClick: () => handleFilterChange('material', m.value) })) }}>
                        <Button shape="round" type={filters.material ? 'primary' : 'default'}>{filters.material || (lang === 'pl' ? 'Materiał' : 'Material')}</Button>
                    </Dropdown>

                    <Dropdown placement="bottom" menu={{ items: seasons.map(se => ({ key: se.value || 'all-se', label: se.label, onClick: () => handleFilterChange('season', se.value) })) }}>
                        <Button shape="round" type={filters.season ? 'primary' : 'default'}>{filters.season || (lang === 'pl' ? 'Sezon' : 'Season')}</Button>
                    </Dropdown>

                    <Popover content={priceContent} title={lang === 'pl' ? 'Zakres cenowy (PLN)' : 'Price Range (PLN)'} trigger="click" placement="bottom">
                        <Button shape="round" type={(filters.minPrice !== null || filters.maxPrice !== null) ? 'primary' : 'default'}>
                            {(filters.minPrice !== null || filters.maxPrice !== null)
                                ? `${filters.minPrice ?? 0} - ${filters.maxPrice ?? '∞'} PLN`
                                : (lang === 'pl' ? 'Cena' : 'Price')}
                        </Button>
                    </Popover>

                    {hasActiveFilters && (
                        <Button danger shape="round" onClick={() => {
                            setFilters({ gender: null, masterCategory: null, subCategory: null, baseColour: [], shade: null, season: null, material: null, fit: null, size: null, searchTerm: null, minPrice: null, maxPrice: null });
                            setSortOrder(null);
                        }}>
                            {lang === 'pl' ? 'Wyczyść filtry' : 'Clear filters'}
                        </Button>
                    )}

                    <div style={{ marginLeft: 'auto' }}>
                        <Dropdown placement="bottomRight" menu={{ items: sortOptions.map(s => ({ key: s.value || 'default-sort', label: s.label, onClick: () => setSortOrder(s.value as any) })) }}>
                            <Button shape="round" type={sortOrder ? 'primary' : 'default'}>{sortOptions.find(s => s.value === sortOrder)?.label || (lang === 'pl' ? 'Sortuj' : 'Sort by')}</Button>
                        </Dropdown>
                    </div>
                </div>
            </div>

            <div style={{ flex: 1, paddingTop: '175px', paddingBottom: '60px', maxWidth: '1400px', margin: '0 auto', width: '100%', paddingLeft: '24px', paddingRight: '24px' }}>
                <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '24px', padding: '60px 30px', textAlign: 'center', marginBottom: '40px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                    <Title style={{ color: 'white', fontSize: '3rem', margin: 0, fontWeight: 800 }}>
                        {lang === 'pl' ? 'Nowa Kolekcja' : 'New Collection'}
                    </Title>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px' }}>
                    {isInitialLoading && <div style={{ padding: '100px', textAlign: 'center', width: '100%' }}><Title level={4}>Loading...</Title></div>}
                    {error && <div style={{ padding: '100px', textAlign: 'center', width: '100%' }}><Title level={4} type="danger">An error occurred</Title></div>}
                    {!isInitialLoading && data?.getProducts?.length === 0 && (
                        <div style={{ padding: '80px', textAlign: 'center', width: '100%' }}>
                            <Title level={4} type="secondary">{lang === 'pl' ? 'Brak produktów spełniających kryteria' : 'No products match your criteria'}</Title>
                        </div>
                    )}
                    {data?.getProducts?.map((product: any) => (
                        <ProductBox key={product.id} product={product} initialIsFavorite={favIds.includes(product.id)} initialIsInCart={cartIds.includes(product.id)} />
                    ))}
                </div>

                {!isInitialLoading && hasMore && data?.getProducts?.length > 0 && (
                    <div style={{ textAlign: 'center', marginTop: '40px' }}>
                        <Button type="primary" size="large" shape="round" loading={isLoadingMore} onClick={handleLoadMore}>
                            {lang === 'pl' ? 'Załaduj więcej' : 'Load More'}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

function App() {
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem('appTheme');
        return savedTheme !== null ? savedTheme === 'dark' : true;
    });

    const [lang, setLang] = useState(() => localStorage.getItem('appLang') || 'en');

    const toggleTheme = () => {
        setIsDarkMode(prev => {
            const newMode = !prev;
            localStorage.setItem('appTheme', newMode ? 'dark' : 'light');
            return newMode;
        });
    };

    const toggleLang = () => {
        setLang(prev => {
            const next = prev === 'en' ? 'pl' : 'en';
            localStorage.setItem('appLang', next);
            return next;
        });
    };

    return (
        <LanguageContext.Provider value={{ lang, toggleLang }}>
            <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
                <ConfigProvider theme={{ algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/sell-page" element={<SellPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/favorites" element={<FavoritesPage />} />
                            <Route path="/cart" element={<CartPage />} />
                            <Route path="/account" element={<AccountPage />} />
                            <Route path="/product/:id" element={<ProductDetailsPage />} />
                            <Route path="/checkout" element={<CheckoutPage />} />
                        </Routes>
                    </BrowserRouter>
                </ConfigProvider>
            </ThemeContext.Provider>
        </LanguageContext.Provider>
    );
}

export default App;