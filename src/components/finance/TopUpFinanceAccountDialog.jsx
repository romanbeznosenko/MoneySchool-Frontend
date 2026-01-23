import { useState, useEffect } from 'react';
import { Modal, Form, InputNumber, Button, message, Space, Typography } from 'antd';
import { PlusCircleOutlined } from '@ant-design/icons';
import { financeService } from '../../services/financeService';

const { Text } = Typography;

export default function TopUpFinanceAccountDialog({ open, onClose, onAccountUpdated, account }) {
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

            await financeService.topUpFinanceAccount(account.id, values.amount);

            message.success('Account topped up successfully!');
            form.resetFields();
            onAccountUpdated?.();
        } catch (error) {
            if (error.errorFields) {
                // Validation errors
                return;
            }
            console.error('Top up finance account error:', error);
            message.error(error.message || 'Failed to top up account');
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
                    <PlusCircleOutlined />
                    <span>Top Up Finance Account</span>
                </Space>
            }
            open={open}
            onCancel={handleCancel}
            footer={[
                <Button key="cancel" onClick={handleCancel}>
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
                    Top Up Account
                </Button>,
            ]}
            width={600}
        >
            {account && (
                <div style={{ marginBottom: 16, padding: '12px 16px', background: '#f5f5f5', borderRadius: 8 }}>
                    <Text type="secondary">Current Balance: </Text>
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
                    name="amount"
                    label="Top Up Amount (PLN)"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter top up amount',
                        },
                        {
                            type: 'number',
                            min: 0.01,
                            message: 'Amount must be greater than 0',
                        },
                    ]}
                    help="Enter the amount you want to add to your current balance"
                >
                    <InputNumber
                        placeholder="0.00"
                        size="large"
                        style={{ width: '100%' }}
                        precision={2}
                        step={0.01}
                        min={0.01}
                        formatter={(value) => {
                            if (!value) return '';
                            const parts = value.toString().split('.');
                            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                            return parts.join('.');
                        }}
                        parser={(value) => value.replace(/,/g, '')}
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}
