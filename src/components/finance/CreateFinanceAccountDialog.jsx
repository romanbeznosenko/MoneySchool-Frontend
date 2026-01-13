import { useState } from 'react';
import { Modal, Form, InputNumber, Button, message, Space, Switch } from 'antd';
import { BankOutlined } from '@ant-design/icons';
import { financeService } from '../../services/financeService';

export default function CreateFinanceAccountDialog({ open, onClose, onAccountCreated }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const accountData = {
                isTreasurerAccount: values.isTreasurerAccount || false,
                balance: values.balance || 0,
            };

            await financeService.createFinanceAccount(accountData);

            message.success('Finance account created successfully!');
            form.resetFields();
            onAccountCreated?.();
        } catch (error) {
            if (error.errorFields) {
                // Validation errors
                return;
            }
            console.error('Create finance account error:', error);
            message.error(error.message || 'Failed to create finance account');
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
                    <BankOutlined />
                    <span>Create Finance Account</span>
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
                    Create Account
                </Button>,
            ]}
            width={600}
        >
            <Form
                form={form}
                layout="vertical"
                requiredMark="optional"
                initialValues={{
                    isTreasurerAccount: false,
                    balance: 0,
                }}
            >
                <Form.Item
                    name="balance"
                    label="Initial Balance (PLN)"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter initial balance',
                        },
                        {
                            type: 'number',
                            min: 0,
                            message: 'Balance must be 0 or greater',
                        },
                    ]}
                    help="Enter the starting balance for this account"
                >
                    <InputNumber
                        placeholder="0.00"
                        size="large"
                        style={{ width: '100%' }}
                        precision={2}
                        step={0.01}
                        min={0}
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
                    name="isTreasurerAccount"
                    label="Treasurer Account"
                    valuePropName="checked"
                    help="Enable if this is a class treasurer account for managing collections"
                >
                    <Switch />
                </Form.Item>
            </Form>
        </Modal>
    );
}
