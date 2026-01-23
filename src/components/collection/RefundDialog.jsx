import { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Button, message, Space, Typography, Select, Alert } from 'antd';
import { RollbackOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { financeService } from '../../services/financeService';
import { studentService } from '../../services/studentService';

const { TextArea } = Input;
const { Text } = Typography;

export default function RefundDialog({ open, onClose, onRefundSuccess, collection }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [students, setStudents] = useState([]);
    const [loadingStudents, setLoadingStudents] = useState(false);

    useEffect(() => {
        if (open) {
            form.resetFields();
            fetchStudents();
        }
    }, [open, form]);

    const fetchStudents = async () => {
        try {
            setLoadingStudents(true);
            const response = await studentService.getUserStudents(1, 100);
            setStudents(response.students || []);
        } catch (err) {
            console.error('Failed to fetch students:', err);
            message.error('Failed to load students');
        } finally {
            setLoadingStudents(false);
        }
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const refundData = {
                studentId: values.studentId,
                amount: values.amount,
                reason: values.reason,
            };

            await financeService.createRefund(collection.id, refundData);

            message.success('Refund processed successfully!');
            form.resetFields();
            onRefundSuccess?.();
        } catch (error) {
            if (error.errorFields) {
                // Validation errors
                return;
            }
            console.error('Refund error:', error);
            message.error(error.message || 'Failed to process refund');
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
                    <RollbackOutlined />
                    <span>Refund to Parent Account</span>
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
                    Process Refund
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
                        message="Refund from Collection"
                        description="Return funds from this collection to a parent's account. This will reduce the collection's balance."
                        type="warning"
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
                    name="studentId"
                    label="Student (Parent Account)"
                    rules={[
                        {
                            required: true,
                            message: 'Please select a student',
                        },
                    ]}
                    help="Select the student whose parent will receive the refund"
                >
                    <Select
                        placeholder="Select a student"
                        loading={loadingStudents}
                        size="large"
                        showSearch
                        optionFilterProp="label"
                        options={students.map((student) => ({
                            value: student.id,
                            label: `${student.firstName} ${student.lastName}`,
                        }))}
                    />
                </Form.Item>

                <Form.Item
                    name="amount"
                    label="Refund Amount (PLN)"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter refund amount',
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
                    help="Enter the amount to refund"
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

                <Form.Item
                    name="reason"
                    label="Refund Reason"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter refund reason',
                        },
                        {
                            max: 500,
                            message: 'Reason cannot exceed 500 characters',
                        },
                    ]}
                    help="Provide the reason for this refund"
                >
                    <TextArea
                        placeholder="e.g., Collection cancelled, Overpayment, Event cancelled"
                        rows={4}
                        maxLength={500}
                        showCount
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}
