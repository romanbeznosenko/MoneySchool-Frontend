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
				amount: undefined,
            });
        }
    }, [open, account, form]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

			const accountData = {
				amount: values.amount,
			};

            await financeService.updateFinanceAccount(account.id, accountData);

			message.success('Finance account topped up successfully!');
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
					Top Up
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
					name="amount"
					label="Top-up amount (PLN)"
                    rules={[
                        {
                            required: true,
							message: 'Please enter top-up amount',
                        },
                        {
                            type: 'number',
							min: 0.01,
							message: 'Amount must be greater than 0',
                        },
                    ]}
					help="This adds the entered amount to your current balance"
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
