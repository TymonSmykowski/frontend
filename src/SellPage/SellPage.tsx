import { Button, Card, Col, Form, Input, Radio, Row, Typography, Select, InputNumber, message } from "antd";
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ThemeContext } from "../App.tsx";

const { Title, Text } = Typography;

export function SellPage() {
    const navigate = useNavigate();
    const { isDarkMode } = useContext(ThemeContext);
    const [form] = Form.useForm();

    type ProductData = {
        name?: string;
        gender?: string;
        masterCategory?: string;
        subCategory?: string;
        articleType?: string;
        baseColour?: string;
        season?: string;
        year?: number;
        usage_type?: string;
    }

    const onFinish = (values: ProductData) => {
        console.log("Submitted data:", values);
        message.success("Product has been successfully listed for sale!");
        form.resetFields();
    };

    return (
        <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "100vh",
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: "40px 20px"
        }}>
            <div style={{ width: '100%', maxWidth: '800px', marginBottom: '20px' }}>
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
                    maxWidth: '800px',
                    borderRadius: '16px',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
                    border: 'none',
                    backgroundColor: isDarkMode ? '#1f1f1f' : '#ffffff'
                }}
                styles={{ body: { padding: '40px' } }}
            >
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <Title level={2} style={{ margin: 0, color: isDarkMode ? 'white' : 'black' }}>
                        List a Product
                    </Title>
                    <Text type="secondary" style={{ fontSize: '16px' }}>
                        Fill in the details below to add a new product to the inventory
                    </Text>
                </div>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    initialValues={{ gender: 'Men' }}
                >
                    <Form.Item<ProductData>
                        label="Product Name"
                        name="name"
                        rules={[{ required: true, message: 'Please enter the product name!' }]}
                    >
                        <Input size="large" placeholder="e.g. Nike Air Max 90" />
                    </Form.Item>

                    <Row gutter={24}>
                        <Col xs={24} md={12}>
                            <Form.Item<ProductData>
                                label="Gender"
                                name="gender"
                            >
                                <Radio.Group optionType="button" buttonStyle="solid" size="large">
                                    <Radio value="Men">Men</Radio>
                                    <Radio value="Women">Women</Radio>
                                    <Radio value="Kids">Kids</Radio>
                                </Radio.Group>
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<ProductData>
                                label="Base Colour"
                                name="baseColour"
                                rules={[{ required: true, message: 'Please enter the base colour!' }]}
                            >
                                <Input size="large" placeholder="e.g. Black" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={24}>
                        <Col xs={24} md={12}>
                            <Form.Item<ProductData>
                                label="Master Category"
                                name="masterCategory"
                                rules={[{ required: true, message: 'Please enter the master category!' }]}
                            >
                                <Input size="large" placeholder="e.g. Apparel" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<ProductData>
                                label="Sub Category"
                                name="subCategory"
                                rules={[{ required: true, message: 'Please enter the sub category!' }]}
                            >
                                <Input size="large" placeholder="e.g. Topwear" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={24}>
                        <Col xs={24} md={12}>
                            <Form.Item<ProductData>
                                label="Article Type"
                                name="articleType"
                                rules={[{ required: true, message: 'Please enter the article type!' }]}
                            >
                                <Input size="large" placeholder="e.g. T-shirt" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<ProductData>
                                label="Usage Type"
                                name="usage_type"
                            >
                                <Input size="large" placeholder="e.g. Sports, Casual" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={24}>
                        <Col xs={24} md={12}>
                            <Form.Item<ProductData>
                                label="Season"
                                name="season"
                                rules={[{ required: true, message: 'Please select a season!' }]}
                            >
                                <Select size="large" placeholder="Select season">
                                    <Select.Option value="Spring">Spring</Select.Option>
                                    <Select.Option value="Summer">Summer</Select.Option>
                                    <Select.Option value="Fall">Fall</Select.Option>
                                    <Select.Option value="Winter">Winter</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item<ProductData>
                                label="Release Year"
                                name="year"
                            >
                                <InputNumber size="large" style={{ width: '100%' }} placeholder="e.g. 2026" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item style={{ marginTop: '20px', marginBottom: 0 }}>
                        <Button type="primary" htmlType="submit" size="large" block shape="round">
                            List product for sale
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
}