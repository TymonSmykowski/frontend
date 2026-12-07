import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {gql} from "@apollo/client";
import { Button, Card, Typography, Radio, Input, Space, Divider, message } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { ThemeContext } from "../App.tsx";
import { useMutation, useQuery } from "@apollo/client/react";

const { Title, Text } = Typography;

const GET_USER_CART = gql`
    query GetUserCart($userId: ID!) {
        getUserCart(userId: $userId) {
            id
            productDisplayName
        }
    }
`;

const CREATE_ORDER = gql`
    mutation CreateOrder($userId: ID, $items: String!, $totalPrice: Float!, $deliveryMethod: String!, $paymentMethod: String!) {
        createOrder(userId: $userId, items: $items, totalPrice: $totalPrice, deliveryMethod: $deliveryMethod, paymentMethod: $paymentMethod) {
            id
            status
        }
    }
`;

export function CheckoutPage() {
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const { data } = useQuery(GET_USER_CART, { variables: { userId: user?.id }, skip: !user });
    const [createOrder, { loading }] = useMutation(CREATE_ORDER);

    const [deliveryMethod, setDeliveryMethod] = useState("Parcel Locker (InPost)");
    const [paymentMethod, setPaymentMethod] = useState("BLIK");
    const [blikCode, setBlikCode] = useState("");

    const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
    const items = user ? (data?.getUserCart || []) : guestCart;
    const total = items.reduce((sum: number, item: any) => sum + Number(item.id) / 10, 0);

    const handleSubmitOrder = async () => {
        if (items.length === 0) return;
        const itemNames = items.map((i: any) => i.productDisplayName).join(', ');
        await createOrder({
            variables: {
                userId: user?.id || null,
                items: itemNames,
                totalPrice: Number(total.toFixed(2)),
                deliveryMethod,
                paymentMethod
            }
        });
        if (!user) {
            localStorage.removeItem('guestCart');
        }
        message.success("Order placed and paid successfully!");
        navigate(user ? '/account' : '/');
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: isDarkMode ? '#141414' : '#f5f5f7', padding: '40px 20px' }}>
            <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/cart')} style={{ marginBottom: 20 }}>
                    Back to Cart
                </Button>
                <Card style={{ borderRadius: 16 }}>
                    <Title level={2}>Checkout</Title>

                    <Title level={4}>1. Select Delivery Method</Title>
                    <Radio.Group value={deliveryMethod} onChange={e => setDeliveryMethod(e.target.value)} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                        <Radio value="Parcel Locker (InPost)">Parcel Locker (InPost) (0 PLN)</Radio>
                        <Radio value="In-store Pickup">In-store Pickup (0 PLN)</Radio>
                        <Radio value="Courier Delivery">Courier Delivery (0 PLN)</Radio>
                    </Radio.Group>

                    <Divider />

                    <Title level={4}>2. Select Payment Method</Title>
                    <Radio.Group value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                        <Radio value="BLIK">BLIK</Radio>
                        <Radio value="Deferred Payment (Klarna / PayPo)">Deferred Payment (Pay in 30 days)</Radio>
                        <Radio value="Credit / Debit Card">Credit / Debit Card</Radio>
                    </Radio.Group>

                    {paymentMethod === "BLIK" && (
                        <Input
                            placeholder="Enter 6-digit BLIK code"
                            maxLength={6}
                            value={blikCode}
                            onChange={e => setBlikCode(e.target.value)}
                            style={{ maxWidth: 250, marginBottom: 24 }}
                        />
                    )}

                    <Divider />

                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                        <Text strong style={{ fontSize: 18 }}>Total to pay: {total.toFixed(2)} PLN</Text>
                        <Button type="primary" size="large" shape="round" loading={loading} onClick={handleSubmitOrder}>
                            Order & Pay
                        </Button>
                    </Space>
                </Card>
            </div>
        </div>
    );
}