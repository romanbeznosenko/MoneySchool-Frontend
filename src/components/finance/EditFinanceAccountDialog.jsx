import { useState, useEffect } from 'react';
import { Modal, Form, InputNumber, Button, message, Space } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { financeService } from '../../services/financeService';

export default function EditFinanceAccountDialog({ open, onClose, onAccountUpdated, account }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && account) {
            form.setFieldsValue({
                balance: account.balance,
            });
        }
    }, [open, account, form]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const accountData = {
                balance: values.balance,
            };

            await financeService.updateFinanceAccount(account.id, accountData);

            message.success('Finance account updated successfully!');
            onAccountUpdated?.();
        } catch (error) {
            if (error.errorFields) {
                // Validation errors
                return;
            }
            console.error('Update finance account error:', error);
            message.error(error.message || 'Failed to update finance account');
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
                    <EditOutlined />
                    <span>Edit Finance Account</span>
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
                    Update Account
                </Button>,
            ]}
            width={600}
        >
            <Form
                form={form}
                layout="vertical"
                requiredMark="optional"
            >
                <Form.Item
                    name="balance"
                    label="Balance (PLN)"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter balance',
                        },
                        {
                            type: 'number',
                            min: 0,
                            message: 'Balance must be 0 or greater',
                        },
                    ]}
                    help="Update the current balance for this account"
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
            </Form>
        </Modal>
    );
}
