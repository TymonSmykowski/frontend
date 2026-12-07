import { Button, Card, Form, Input, Typography, Tabs, List, Tag, Alert, message } from "antd";
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gql } from "@apollo/client";
import { ThemeContext } from "../App.tsx";
import { useQuery, useMutation } from "@apollo/client/react";

const { Title } = Typography;

const GET_USER_BY_ID = gql`
    query GetUserById($id: ID!) {
        getUserById(id: $id) {
            id
            username
            first_name
            last_name
            phone_number
            email
            country
            address_line1
            address_line2
            zip_code
        }
    }
`;

const UPDATE_USER = gql`
    mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
        updateUser(id: $id, input: $input) {
            id
            username
            first_name
            last_name
            phone_number
            email
            country
            address_line1
            address_line2
            zip_code
        }
    }
`;

const GET_USER_ORDERS = gql`
    query GetUserOrders($userId: ID!) {
        getUserOrders(userId: $userId) {
            id
            items
            totalPrice
            deliveryMethod
            paymentMethod
            status
            createdAt
        }
    }
`;

const REQUEST_RETURN = gql`
    mutation RequestReturn($orderId: ID!) {
        requestReturn(orderId: $orderId) {
            id
            status
        }
    }
`;

export function AccountPage() {
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);
    const [form] = Form.useForm();
    const [savedAlert, setSavedAlert] = useState(false);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const { data: userData } = useQuery(GET_USER_BY_ID, { variables: { id: user?.id }, skip: !user, fetchPolicy: 'network-only' });
    const { data: orderData, refetch: refetchOrders } = useQuery(GET_USER_ORDERS, { variables: { userId: user?.id }, skip: !user, fetchPolicy: 'network-only' });
    const [updateUser, { loading: saving }] = useMutation(UPDATE_USER);
    const [requestReturn] = useMutation(REQUEST_RETURN);

    useEffect(() => {
        const current = userData?.getUserById || user;
        if (current) {
            form.setFieldsValue({
                username: current.username,
                first_name: current.first_name || '',
                last_name: current.last_name || '',
                phone_number: current.phone_number || '',
                email: current.email || '',
                country: current.country || '',
                zip_code: current.zip_code || '',
                address_line1: current.address_line1 || '',
                address_line2: current.address_line2 || ''
            });
        }
    }, [userData, form]);

    if (!user) {
        return (
            <div style={{ padding: 50, textAlign: 'center', minHeight: '100vh', backgroundColor: isDarkMode ? '#141414' : '#f5f5f7' }}>
                <Title level={2}>Log in to view your profile</Title>
                <Button type="primary" onClick={() => navigate('/login')}>Log in</Button>
            </div>
        );
    }

    const handleReturn = async (orderId: string) => {
        await requestReturn({ variables: { orderId } });
        refetchOrders();
        message.success("Quick return requested for order #" + orderId);
    };

    const onFinish = async (values: any) => {
        const res = await updateUser({
            variables: {
                id: user.id,
                input: {
                    first_name: values.first_name,
                    last_name: values.last_name,
                    phone_number: values.phone_number,
                    email: values.email,
                    country: values.country,
                    zip_code: values.zip_code,
                    address_line1: values.address_line1,
                    address_line2: values.address_line2
                }
            }
        });
        if (res.data?.updateUser) {
            localStorage.setItem('user', JSON.stringify(res.data.updateUser));
            window.dispatchEvent(new Event('userUpdated'));
            setSavedAlert(true);
            message.success("Profile and address details saved successfully!");
        }
    };

    return (
        <div style={{ minHeight: "100vh", backgroundColor: isDarkMode ? '#141414' : '#f5f5f7', padding: "40px 20px" }}>
            <div style={{ maxWidth: 800, margin: '0 auto' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 20 }}>
                    Back to Store
                </Button>

                <Card style={{ borderRadius: 16 }}>
                    <Tabs
                        items={[
                            {
                                key: 'profile',
                                label: 'Account & Address Details',
                                children: (
                                    <>
                                        {savedAlert && (
                                            <Alert
                                                message="Changes Saved"
                                                description="Your personal and address information has been updated."
                                                type="success"
                                                showIcon
                                                closable
                                                onClose={() => setSavedAlert(false)}
                                                style={{ marginBottom: 20 }}
                                            />
                                        )}
                                        <Form form={form} layout="vertical" onFinish={onFinish}>
                                            <Form.Item label="Username" name="username"><Input disabled /></Form.Item>
                                            <Form.Item label="First Name" name="first_name"><Input placeholder="Enter first name" /></Form.Item>
                                            <Form.Item label="Last Name" name="last_name"><Input placeholder="Enter last name" /></Form.Item>
                                            <Form.Item label="Phone Number" name="phone_number"><Input placeholder="Enter phone number" /></Form.Item>
                                            <Form.Item label="Email" name="email"><Input placeholder="Enter email" /></Form.Item>
                                            <Form.Item label="Country" name="country"><Input placeholder="Enter country" /></Form.Item>
                                            <Form.Item label="ZIP Code" name="zip_code"><Input placeholder="Enter ZIP code" /></Form.Item>
                                            <Form.Item label="Address Line 1" name="address_line1"><Input placeholder="Street and house number" /></Form.Item>
                                            <Form.Item label="Address Line 2" name="address_line2"><Input placeholder="Apartment / Suite (optional)" /></Form.Item>
                                            <Button type="primary" htmlType="submit" size="large" shape="round" block loading={saving}>
                                                Save Changes
                                            </Button>
                                        </Form>
                                    </>
                                )
                            },
                            {
                                key: 'orders',
                                label: 'Order History & Returns',
                                children: (
                                    <List
                                        dataSource={orderData?.getUserOrders || []}
                                        locale={{ emptyText: "No orders yet" }}
                                        renderItem={(order: any) => (
                                            <List.Item
                                                actions={[
                                                    order.status === 'Paid' ? (
                                                        <Button danger onClick={() => handleReturn(order.id)}>Request Quick Return</Button>
                                                    ) : (
                                                        <Tag color="orange">{order.status}</Tag>
                                                    )
                                                ]}
                                            >
                                                <List.Item.Meta
                                                    title={`Order #${order.id} — ${order.totalPrice.toFixed(2)} PLN`}
                                                    description={
                                                        <div>
                                                            <div>Items: {order.items}</div>
                                                            <div>Delivery: {order.deliveryMethod} | Payment: {order.paymentMethod}</div>
                                                            <div>Date: {order.createdAt}</div>
                                                        </div>
                                                    }
                                                />
                                            </List.Item>
                                        )}
                                    />
                                )
                            }
                        ]}
                    />
                </Card>
            </div>
        </div>
    );
}