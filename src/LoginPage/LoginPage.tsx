import { Button, Card, Form, Input, Typography, message } from "antd";
import { gql } from "@apollo/client";
import { useLazyQuery } from "@apollo/client/react";

const { Title, Text } = Typography;

const LOG_USER = gql`
    query LogUser($username: String!, $password: String!) {
        logUser(username: $username, password: $password) {
            id
            username
        }
    }`;

type UserInfo = {
    login?: string,
    password?: string
}

export function LoginPage() {
    const [messageApi, contextHolder] = message.useMessage();

    const [loginUser, { loading }] = useLazyQuery(LOG_USER);

    const onFinish = async (values: UserInfo) => {
        try {
            const response = await loginUser({
                variables: {
                    username: values.login,
                    password: values.password
                },
                fetchPolicy: 'network-only'
            });

            if (response.error) {
                messageApi.error(response.error.message);
                return;
            }

            if (response.data && response.data.logUser) {
                messageApi.success(`Successfully logged in as: ${response.data.logUser.username}`);

                localStorage.setItem('user', JSON.stringify(response.data.logUser));

                setTimeout(() => {
                    window.location.href = '/';
                }, 1000);
            }

        } catch (error: any) {
            messageApi.error(error.message || "An unexpected error occurred");
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '20px'
        }}>
            {contextHolder}
            <Card
                style={{
                    width: '100%',
                    maxWidth: '420px',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
                    borderRadius: '16px',
                    padding: '10px'
                }}
            >
                <Title level={2} style={{ textAlign: 'center', marginTop: 0, marginBottom: '8px' }}>
                    Welcome Back
                </Title>
                <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginBottom: '24px' }}>
                    Sign in to your account
                </Text>

                <Form layout={"vertical"} onFinish={onFinish}>
                    <Form.Item<UserInfo>
                        label={"Username"}
                        name={"login"}
                        rules={[{ required: true, message: 'Please input your username!' }]}
                    >
                        <Input size="large" placeholder="Enter username" />
                    </Form.Item>

                    <Form.Item<UserInfo>
                        label={"Password"}
                        name={"password"}
                        rules={[{ required: true, message: 'Please input your password!' }]}
                    >
                        <Input.Password size="large" placeholder="Enter password" />
                    </Form.Item>

                    <Form.Item style={{ marginTop: '32px', marginBottom: '16px' }}>
                        <Button type="primary" htmlType="submit" size="large" block shape="round" loading={loading}>
                            Sign in
                        </Button>
                    </Form.Item>
                </Form>

                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    <Text type="secondary">Don't have an account yet? </Text>
                    <a href="/register" style={{ fontWeight: 'bold', color: '#667eea' }}>Register</a>
                </div>
            </Card>
        </div>
    );
}