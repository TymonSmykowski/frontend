import { Button, Card, Col, DatePicker, Form, Input, Radio, Row, Typography, message, Divider } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";

const { Title, Text } = Typography;

const ADD_USER = gql`
    mutation AddUser($input: UserInput!) {
        addUser(input: $input) {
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

const SYNC_GUEST_DATA = gql`
    mutation SyncGuestData($userId: ID!, $cartIds: [ID!]!, $favoriteIds: [ID!]!) {
        syncGuestData(userId: $userId, cartIds: $cartIds, favoriteIds: $favoriteIds)
    }
`;

type UserCredentials = {
    login?: string,
    password?: string,
}

type UserInfo = {
    first_name?: string,
    last_name?: string,
    email?: string,
    phone_number?: string,
    birth_date?: any,
    gender?: string
}

type UserAddress = {
    country?: string,
    address_line1?: string,
    address_line2?: string,
    zip_code?: string
}

type UserAllData = UserCredentials & UserInfo & UserAddress

export function RegisterPage() {
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [addUser, { loading }] = useMutation(ADD_USER);
    const [syncGuestData] = useMutation(SYNC_GUEST_DATA);
    const [form] = Form.useForm();

    const handleFinish = async (values: UserAllData) => {
        try {
            const formattedInput: any = {
                username: values.login,
                password: values.password,
                ...(values.first_name && { first_name: values.first_name }),
                ...(values.last_name && { last_name: values.last_name }),
                ...(values.email && { email: values.email }),
                ...(values.phone_number && { phone_number: values.phone_number }),
                ...(values.gender && { gender: values.gender }),
                ...(values.country && { country: values.country }),
                ...(values.address_line1 && { address_line1: values.address_line1 }),
                ...(values.address_line2 && { address_line2: values.address_line2 }),
                ...(values.zip_code && { zip_code: values.zip_code }),
            };

            if (values.birth_date) {
                formattedInput.birth_date = values.birth_date.format('YYYY-MM-DD');
            }

            const response = await addUser({ variables: { input: formattedInput } });

            if (response.data && response.data.addUser) {
                const newUser = response.data.addUser;
                const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
                const guestFavs = JSON.parse(localStorage.getItem('guestFavorites') || '[]');

                if (guestCart.length > 0 || guestFavs.length > 0) {
                    await syncGuestData({
                        variables: {
                            userId: newUser.id,
                            cartIds: guestCart.map((p: any) => p.id),
                            favoriteIds: guestFavs.map((p: any) => p.id)
                        }
                    });
                    localStorage.removeItem('guestCart');
                    localStorage.removeItem('guestFavorites');
                }

                localStorage.setItem('user', JSON.stringify(newUser));
                messageApi.success(`Account ${newUser.username} created! Logging you in...`);
                form.resetFields();

                setTimeout(() => {
                    window.location.href = '/';
                }, 800);
            }
        } catch (error: any) {
            messageApi.error(error.message || "An error occurred during registration");
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '40px 20px'
        }}>
            {contextHolder}
            <Card
                style={{
                    width: '100%',
                    maxWidth: '700px',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
                    borderRadius: '16px',
                    padding: '10px 20px'
                }}
            >
                <Button
                    type="text"
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate('/')}
                    style={{ marginBottom: '12px', paddingLeft: 0 }}
                >
                    Back to Store
                </Button>

                <Title level={2} style={{ textAlign: "center", marginTop: 0, marginBottom: '8px' }}>
                    Create an Account
                </Title>
                <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginBottom: '32px' }}>
                    Fill in the details below to join us
                </Text>

                <Form
                    form={form}
                    onFinish={handleFinish}
                    layout={'vertical'}
                >
                    <Divider orientation="left" plain>Account Details</Divider>
                    <Row gutter={20}>
                        <Col xs={24} md={12}>
                            <Form.Item<UserCredentials>
                                label={'Username'}
                                name={'login'}
                                rules={[{ required: true, message: 'Please input your username!' }]}
                            >
                                <Input size="large" placeholder="Username" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<UserCredentials>
                                label={'Password'}
                                name={'password'}
                                rules={[{ required: true, message: 'Please input your password!' }]}
                            >
                                <Input.Password size="large" placeholder="Password" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Divider orientation="left" plain>Personal Information</Divider>
                    <Row gutter={20}>
                        <Col xs={24} md={12}>
                            <Form.Item<UserInfo> label={'First Name'} name={'first_name'}>
                                <Input size="large" placeholder="John" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<UserInfo> label={'Last Name'} name={'last_name'}>
                                <Input size="large" placeholder="Doe" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={20}>
                        <Col xs={24} md={12}>
                            <Form.Item<UserInfo>
                                label={'Email'}
                                name={'email'}
                                rules={[{ type: 'email', message: 'Please enter a valid email!' }]}
                            >
                                <Input size="large" placeholder="john@example.com" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<UserInfo> label={'Phone Number'} name={'phone_number'}>
                                <Input size="large" placeholder="+1 234 567 890" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={20}>
                        <Col xs={24} md={12}>
                            <Form.Item<UserInfo> label={'Birth Date'} name={'birth_date'}>
                                <DatePicker size="large" style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<UserInfo> label={'Gender'} name={'gender'}>
                                <Radio.Group style={{ marginTop: '8px' }}>
                                    <Radio value={'Male'}>Male</Radio>
                                    <Radio value={'Female'}>Female</Radio>
                                    <Radio value={'Other'}>Other</Radio>
                                </Radio.Group>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Divider orientation="left" plain>Address</Divider>
                    <Row gutter={20}>
                        <Col xs={24} md={12}>
                            <Form.Item<UserAddress> label={'Country'} name={'country'}>
                                <Input size="large" placeholder="Country" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<UserAddress> label={'ZIP Code'} name={'zip_code'}>
                                <Input size="large" placeholder="ZIP Code" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item<UserAddress> label={'Address Line 1'} name={'address_line1'}>
                        <Input size="large" placeholder="Street and house/apartment number" />
                    </Form.Item>

                    <Form.Item<UserAddress> label={'Address Line 2'} name={'address_line2'}>
                        <Input size="large" placeholder="Additional information (optional)" />
                    </Form.Item>

                    <Form.Item style={{ marginTop: '32px', marginBottom: '16px' }}>
                        <Button type={'primary'} htmlType={'submit'} size="large" block shape="round" loading={loading}>
                            Register
                        </Button>
                    </Form.Item>
                </Form>

                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    <Text type="secondary">Already have an account? </Text>
                    <a href="/login" style={{ fontWeight: 'bold', color: '#667eea' }}>Sign in</a>
                </div>
            </Card>
        </div>
    );
}