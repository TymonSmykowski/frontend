import { useState, useContext, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { gql } from "@apollo/client";
import { Button, Card, Typography, Space, Radio, InputNumber, Divider, Tag, message } from "antd";
import { ArrowLeftOutlined, ShoppingCartOutlined, HeartOutlined } from "@ant-design/icons";
import { ThemeContext } from "../App.tsx";
import { useQuery, useMutation } from "@apollo/client/react";

const { Title, Text } = Typography;

const GET_PRODUCT_BY_ID = gql`
    query GetProductById($id: ID!) {
        getProductById(id: $id) {
            id
            productDisplayName
            baseColour
            masterCategory
            subCategory
            material
            fit
            sizes
        }
    }
`;

const TOGGLE_CART = gql`
    mutation ToggleCart($userId: ID!, $productId: ID!) {
        toggleCart(userId: $userId, productId: $productId)
    }
`;

const ALL_COLORS = ['Black', 'White', 'Navy Blue', 'Grey', 'Red', 'Blue', 'Green', 'Brown', 'Pink', 'Yellow'];

function getProductColors(id: string | number, baseColour?: string) {
    const primary = baseColour || "Black";
    const pool = ALL_COLORS.filter(c => c.toLowerCase() !== primary.toLowerCase());
    const str = String(id ?? '1');
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash) + str.charCodeAt(i);
        hash |= 0;
    }
    let seed = Math.abs(hash);
    const picked: string[] = [];
    for (let i = 0; i < 3 && pool.length > 0; i++) {
        const index = seed % pool.length;
        picked.push(pool[index]);
        pool.splice(index, 1);
        seed = Math.floor(seed / 3) + 7;
    }
    return [primary, ...picked];
}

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
        target.src = `https://placehold.co/400x500?text=Product+${id}`;
    }
};

export function ProductDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);

    const { data, loading } = useQuery(GET_PRODUCT_BY_ID, { variables: { id } });
    const [toggleCartMutation] = useMutation(TOGGLE_CART);

    const product = data?.getProductById;
    const availableSizes = product?.sizes ? product.sizes.split(',') : ['S', 'M', 'L', 'XL'];
    const availableColors = product ? getProductColors(product.id, product.baseColour) : ['Black', 'White', 'Navy Blue'];

    const [selectedSize, setSelectedSize] = useState("M");
    const [selectedColor, setSelectedColor] = useState("Black");
    const [height, setHeight] = useState<number | null>(175);
    const [weight, setWeight] = useState<number | null>(70);
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    useEffect(() => {
        if (product) {
            const sizesArr = product.sizes ? product.sizes.split(',') : ['M'];
            if (!sizesArr.includes(selectedSize)) {
                setSelectedSize(sizesArr[0]);
            }
            if (product.baseColour) {
                setSelectedColor(product.baseColour);
            }
        }
    }, [product]);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    if (loading) return <div style={{ padding: 50, textAlign: 'center' }}>Loading...</div>;
    if (!product) return <div style={{ padding: 50, textAlign: 'center' }}>Product not found</div>;

    const price = (Number(product.id) / 10).toFixed(2);
    const gallery = [`/public/${product.id}.jpg`, `/public/${product.id}.jpg`, `/public/${product.id}.jpg`];

    const getRecommendedSize = () => {
        if (!height || !weight) return availableSizes[0];
        let ideal = "M";
        if (weight < 62 && height < 170) ideal = "S";
        else if (weight < 78 && height < 182) ideal = "M";
        else if (weight < 92) ideal = "L";
        else ideal = "XL";
        return availableSizes.includes(ideal) ? ideal : availableSizes[0];
    };

    const handleAddToCart = async () => {
        if (user) {
            await toggleCartMutation({ variables: { userId: user.id, productId: product.id } });
        } else {
            const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
            if (!guestCart.some((p: any) => p.id === product.id)) {
                localStorage.setItem('guestCart', JSON.stringify([...guestCart, product]));
            }
        }
        window.dispatchEvent(new Event('storeUpdated'));
        message.success(`Added to cart (Size: ${selectedSize}, Color: ${selectedColor})`);
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: isDarkMode ? '#141414' : '#f5f5f7', padding: '40px 20px' }}>
            <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 24 }}>
                    Back to Store
                </Button>

                <Card style={{ borderRadius: 16 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40 }}>
                        <div style={{ flex: 1, minWidth: 300 }}>
                            <img
                                src={gallery[activeImageIndex]}
                                alt={product.productDisplayName}
                                onError={(e) => handleImgError(e, product.id)}
                                style={{ width: '100%', height: 450, objectFit: 'cover', borderRadius: 12 }}
                            />
                            <Space style={{ marginTop: 12 }}>
                                {gallery.map((img, idx) => (
                                    <img
                                        key={idx}
                                        src={img}
                                        alt=""
                                        onError={(e) => handleImgError(e, product.id)}
                                        onClick={() => setActiveImageIndex(idx)}
                                        style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, cursor: 'pointer', border: activeImageIndex === idx ? '2px solid #1677ff' : '1px solid #ccc' }}
                                    />
                                ))}
                            </Space>
                        </div>

                        <div style={{ flex: 1, minWidth: 300 }}>
                            <Title level={2}>{product.productDisplayName}</Title>
                            <Title level={3} style={{ color: '#1677ff', marginTop: 0 }}>{price} PLN</Title>

                            <Divider />

                            <div style={{ marginBottom: 20 }}>
                                <Text strong style={{ display: 'block', marginBottom: 8 }}>Select color:</Text>
                                <Radio.Group value={selectedColor} onChange={e => setSelectedColor(e.target.value)} buttonStyle="solid">
                                    {availableColors.map((c: string) => (
                                        <Radio.Button key={c} value={c}>{c}</Radio.Button>
                                    ))}
                                </Radio.Group>
                            </div>

                            <div style={{ marginBottom: 20 }}>
                                <Text strong style={{ display: 'block', marginBottom: 8 }}>Select size:</Text>
                                <Radio.Group value={selectedSize} onChange={e => setSelectedSize(e.target.value)} buttonStyle="solid">
                                    {availableSizes.map((s: string) => (
                                        <Radio.Button key={s} value={s}>{s}</Radio.Button>
                                    ))}
                                </Radio.Group>
                            </div>

                            <Card size="small" title="Size Recommendation Assistant" style={{ marginBottom: 20 }}>
                                <Space wrap>
                                    <span>Height (cm): <InputNumber min={140} max={220} value={height} onChange={setHeight} /></span>
                                    <span>Weight (kg): <InputNumber min={40} max={150} value={weight} onChange={setWeight} /></span>
                                    <Tag color="blue" style={{ fontSize: 14, padding: '4px 10px' }}>Recommended size: {getRecommendedSize()}</Tag>
                                </Space>
                            </Card>

                            <Space style={{ width: '100%', marginBottom: 24 }}>
                                <Button type="primary" size="large" icon={<ShoppingCartOutlined />} onClick={handleAddToCart}>
                                    Add to Cart
                                </Button>
                                <Button size="large" icon={<HeartOutlined />} onClick={() => navigate('/favorites')}>
                                    Favorites
                                </Button>
                            </Space>

                            <Divider />

                            <Title level={5}>Composition & Dimensions</Title>
                            <Text style={{ display: 'block' }}>Composition: 80% {product.material || 'Cotton'}, 20% Polyester</Text>
                            <Text style={{ display: 'block' }}>Fit: {product.fit || 'Regular'}</Text>
                            <Text style={{ display: 'block' }}>Dimensions (Size M): length 70 cm, chest width 54 cm</Text>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}