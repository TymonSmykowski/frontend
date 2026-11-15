import { Button, Card, Form, Input, Typography } from "antd";
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ThemeContext } from "../App.tsx";

const { Title, Text } = Typography;

export function AccountPage() {
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);
    const [form] = Form.useForm();

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    if (!user) {
        return (
            <div style={{ padding: 50, textAlign: 'center', minHeight: '100vh', backgroundColor: isDarkMode ? '#141414' : '#f5f5f7' }}>
                <Title level={2} style={{ color: isDarkMode ? 'white' : 'black' }}>Please log in to view this page</Title>
                <Button type="primary" onClick={() => navigate('/login')}>Log in</Button>
            </div>
        );
    }

    const onFinish = (values: any) => {
        console.log("Updated data:", values);
    };

    return (
        <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "100vh",
            backgroundColor: isDarkMode ? '#141414' : '#f5f5f7',
            padding: "40px 20px"
        }}>
            <div style={{ width: '100%', maxWidth: '600px', marginBottom: '20px' }}>
                <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate('/')}
                    style={{ borderRadius: '8px' }}
                >
                    Back to store
                </Button>
            </div>

            <Card
                style={{
                    width: '100%',
                    maxWidth: '600px',
                    borderRadius: '16px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                    border: 'none',
                    backgroundColor: isDarkMode ? '#1f1f1f' : '#ffffff'
                }}
                styles={{ body: { padding: '40px' } }}
            >
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        backgroundColor: '#1677ff',
                        color: 'white',
                        fontSize: '36px',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px auto'
                    }}>
                        {user.username.charAt(0).toUpperCase()}
                    </div>
                    <Title level={2} style={{ margin: 0, color: isDarkMode ? 'white' : 'black' }}>
                        My Account
                    </Title>
                    <Text type="secondary" style={{ fontSize: '16px' }}>
                        Update your personal details
                    </Text>
                </div>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    initialValues={{ username: user.username }}
                >
                    <Form.Item
                        label="Username"
                        name="username"
                    >
                        <Input size="large" disabled />
                    </Form.Item>

                    <Form.Item
                        label="First Name"
                        name="first_name"
                    >
                        <Input size="large" />
                    </Form.Item>

                    <Form.Item
                        label="Last Name"
                        name="last_name"
                    >
                        <Input size="large" />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                    >
                        <Input size="large" type="email" />
                    </Form.Item>

                    <Form.Item
                        label="Phone Number"
                        name="phone_number"
                    >
                        <Input size="large" />
                    </Form.Item>

                    <Form.Item style={{ marginTop: '30px', marginBottom: 0 }}>
                        <Button type="primary" htmlType="submit" size="large" block shape="round">
                            Save Changes
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
}