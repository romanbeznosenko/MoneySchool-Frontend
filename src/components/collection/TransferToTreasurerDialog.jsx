import { useState, useEffect } from 'react';
import { Modal, Form, InputNumber, Button, message, Space, Typography, Alert } from 'antd';
import { SwapOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { financeService } from '../../services/financeService';

const { Text } = Typography;

export default function TransferToTreasurerDialog({ open, onClose, onTransferSuccess, collection }) {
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

            await financeService.transferFromCollectionToTreasurer(collection.id, values.amount);

            message.success('Transfer completed successfully!');
            form.resetFields();
            onTransferSuccess?.();
        } catch (error) {
            if (error.errorFields) {
                // Validation errors
                return;
            }
            console.error('Transfer error:', error);
            message.error(error.message || 'Failed to complete transfer');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        form.resetFields();
        onClose();
    };

    const availableBalance = collection?.totalCollected || 0;

    return (
        <Modal
            title={
                <Space>
                    <SwapOutlined />
                    <span>Transfer to Treasurer Account</span>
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
                    Transfer Funds
                </Button>,
            ]}
            width={600}
        >
            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <Alert
                        message="Transfer from Collection"
                        description="Transfer collected funds from this collection to the treasurer account. This will reduce the collection's balance."
                        type="info"
                        showIcon
                        style={{ marginBottom: 16 }}
                    />
                </motion.div>
            </AnimatePresence>

            {collection && (
                <div style={{ marginBottom: 16, padding: '12px 16px', background: '#f5f5f5', borderRadius: 8 }}>
                    <Space direction="vertical" size={4} style={{ width: '100%' }}>
                        <div>
                            <Text type="secondary">Collection: </Text>
                            <Text strong>{collection.title}</Text>
                        </div>
                        <div>
                            <Text type="secondary">Available Balance: </Text>
                            <Text strong style={{ fontSize: 16, color: '#52c41a' }}>
                                {availableBalance?.toLocaleString('pl-PL', {
                                    style: 'currency',
                                    currency: 'PLN',
                                })}
                            </Text>
                        </div>
                    </Space>
                </div>
            )}

            <Form
                form={form}
                layout="vertical"
                requiredMark="optional"
            >
                <Form.Item
                    name="amount"
                    label="Transfer Amount (PLN)"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter transfer amount',
                        },
                        {
                            type: 'number',
                            min: 0.01,
                            message: 'Amount must be greater than 0',
                        },
                        {
                            validator: async (_, value) => {
                                if (value > availableBalance) {
                                    throw new Error('Amount exceeds available balance');
                                }
                            },
                        },
                    ]}
                    help="Enter the amount to transfer to the treasurer account"
                >
                    <InputNumber
                        placeholder="0.00"
                        size="large"
                        style={{ width: '100%' }}
                        precision={2}
                        step={0.01}
                        min={0.01}
                        max={availableBalance}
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
