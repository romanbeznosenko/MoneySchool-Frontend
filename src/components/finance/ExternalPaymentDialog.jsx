import { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Button, message, Space, Typography } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { financeService } from '../../services/financeService';

const { TextArea } = Input;
const { Text } = Typography;

export default function ExternalPaymentDialog({ open, onClose, onPaymentSuccess, account }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            form.resetFields();
        }
    }, [open, form]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const paymentData = {
                recipient: values.recipient,
                amount: values.amount,
                description: values.description,
            };

            await financeService.createExternalPayment(account.id, paymentData);

            message.success('External payment created successfully!');
            form.resetFields();
            onPaymentSuccess?.();
        } catch (error) {
            if (error.errorFields) {
                // Validation errors
                return;
            }
            console.error('External payment error:', error);
            message.error(error.message || 'Failed to create external payment');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        form.resetFields();
        onClose();
    };

    return (
        <Modal
            title={
                <Space>
                    <SendOutlined />
                    <span>External Payment</span>
                </Space>
            }
            open={open}
            onCancel={handleCancel}
            footer={[
                <Button key="cancel" onClick={handleCancel} disabled={loading}>
                    Cancel
                </Button>,
                <Button
                    key="submit"
                    type="primary"
                    loading={loading}
                    onClick={handleSubmit}
                    style={{
                        background: '#000',
                        borderColor: '#000',
                    }}
                >
                    Create Payment
                </Button>,
            ]}
            width={600}
        >
            {account && (
                <div style={{ marginBottom: 16, padding: '12px 16px', background: '#f5f5f5', borderRadius: 8 }}>
                    <Text type="secondary">Available Balance: </Text>
                    <Text strong style={{ fontSize: 16, color: '#52c41a' }}>
                        {account.balance?.toLocaleString('pl-PL', {
                            style: 'currency',
                            currency: 'PLN',
                        })}
                    </Text>
                </div>
            )}

            <Form
                form={form}
                layout="vertical"
                requiredMark="optional"
            >
                <Form.Item
                    name="recipient"
                    label="Recipient"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter recipient name',
                        },
                        {
                            max: 200,
                            message: 'Recipient name cannot exceed 200 characters',
                        },
                    ]}
                    help="Enter the name of the payment recipient or organization"
                >
                    <Input
                        placeholder="e.g., School Supplies Store, Event Organizer"
                        size="large"
                        maxLength={200}
                    />
                </Form.Item>

                <Form.Item
                    name="amount"
                    label="Payment Amount (PLN)"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter payment amount',
                        },
                        {
                            type: 'number',
                            min: 0.01,
                            message: 'Amount must be greater than 0',
                        },
                        {
                            validator: async (_, value) => {
                                if (account && value > account.balance) {
                                    throw new Error('Amount exceeds available balance');
                                }
                            },
                        },
                    ]}
                    help="Enter the amount to pay"
                >
                    <InputNumber
                        placeholder="0.00"
                        size="large"
                        style={{ width: '100%' }}
                        precision={2}
                        step={0.01}
                        min={0.01}
                        max={account?.balance || 1000000}
                        formatter={(value) => {
                            if (!value) return '';
                            const parts = value.toString().split('.');
                            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                            return parts.join('.');
                        }}
                        parser={(value) => value.replace(/,/g, '')}
                    />
                </Form.Item>

                <Form.Item
                    name="description"
                    label="Description"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter payment description',
                        },
                        {
                            max: 500,
                            message: 'Description cannot exceed 500 characters',
                        },
                    ]}
                    help="Provide details about the purpose of this payment"
                >
                    <TextArea
                        placeholder="e.g., Payment for class field trip, Purchase of educational materials"
                        rows={4}
                        maxLength={500}
                        showCount
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}
