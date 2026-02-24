import { useState } from 'react';
import { Modal, Input, InputNumber, Button, Alert, Space, Typography } from 'antd';
import { DollarOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { financeService } from '../../services/financeService';

const { TextArea } = Input;
const { Text } = Typography;

export default function TreasurerContributionDialog({ open, onClose, onSuccess, collection }) {
    const [amount, setAmount] = useState(null);
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const handleClose = () => {
        if (!loading) {
            setAmount(null);
            setNote('');
            setError(null);
            setSuccess(null);
            onClose();
        }
    };

    const handleSubmit = async () => {
        setError(null);
        setSuccess(null);

        if (!amount || amount <= 0) {
            setError('Please enter a valid amount');
            return;
        }

        try {
            setLoading(true);
            await financeService.treasurerContribution(collection.id, {
                amount,
                note: note.trim() || undefined,
            });
            setSuccess('Contribution successful!');
            setTimeout(() => {
                onSuccess?.();
                handleClose();
            }, 1500);
        } catch (err) {
            console.error('Treasurer contribution error:', err);
            setError(err.message || 'Failed to process contribution');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={
                <Space>
                    <DollarOutlined />
                    <span>Treasurer Contribution</span>
                </Space>
            }
            open={open}
            onCancel={handleClose}
            footer={[
                <Button key="cancel" onClick={handleClose} disabled={loading || !!success}>
                    Cancel
                </Button>,
                <Button
                    key="submit"
                    type="primary"
                    loading={loading}
                    onClick={handleSubmit}
                    disabled={!amount || amount <= 0 || !!success}
                    style={{ background: '#000', borderColor: '#000' }}
                >
                    Contribute
                </Button>,
            ]}
            width={500}
        >
            <AnimatePresence>
                {(error || success) && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <Alert
                            message={error || success}
                            type={error ? 'error' : 'success'}
                            closable
                            onClose={() => { setError(null); setSuccess(null); }}
                            style={{ marginBottom: 16 }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            <Alert
                message="Contribute your own funds"
                description="Transfer money from your treasurer account directly to this collection."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
            />

            {collection && (
                <div style={{ marginBottom: 16, padding: '12px 16px', background: '#f5f5f5', borderRadius: 8 }}>
                    <Space direction="vertical" size={4} style={{ width: '100%' }}>
                        <div>
                            <Text type="secondary">Collection: </Text>
                            <Text strong>{collection.title}</Text>
                        </div>
                        <div>
                            <Text type="secondary">Remaining: </Text>
                            <Text strong style={{ color: '#1890ff' }}>
                                {collection.remainingAmount?.toLocaleString('pl-PL', {
                                    style: 'currency',
                                    currency: 'PLN',
                                })}
                            </Text>
                        </div>
                    </Space>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                    <label style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Amount (PLN) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <InputNumber
                        placeholder="0.00"
                        value={amount}
                        onChange={setAmount}
                        disabled={loading || !!success}
                        min={0.01}
                        max={collection?.remainingAmount || 1000000}
                        precision={2}
                        step={0.01}
                        size="large"
                        style={{ width: '100%' }}
                    />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Note (Optional)
                    </label>
                    <TextArea
                        placeholder="Add a note"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        disabled={loading || !!success}
                        maxLength={200}
                        rows={2}
                    />
                </div>
            </div>
        </Modal>
    );
}
