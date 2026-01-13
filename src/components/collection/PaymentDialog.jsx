import { useState, useEffect } from 'react';
import { Modal, Input, Button, Alert, InputNumber, Select } from 'antd';
import { CloseOutlined, LoadingOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { financeService } from '../../services/financeService';
import { studentService } from '../../services/studentService';

const { TextArea } = Input;

export default function PaymentDialog({ open, onClose, onPaymentSuccess, collection }) {
    const [studentId, setStudentId] = useState(null);
    const [amount, setAmount] = useState(null);
    const [note, setNote] = useState('');
    const [students, setStudents] = useState([]);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        if (open) {
            fetchStudents();
        }
    }, [open]);

    const fetchStudents = async () => {
        try {
            setLoadingStudents(true);
            const response = await studentService.getUserStudents(1, 100);
            setStudents(response.students || []);
        } catch (err) {
            console.error('Failed to fetch students:', err);
            setError('Failed to load your students');
        } finally {
            setLoadingStudents(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            setStudentId(null);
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

        if (!studentId) {
            setError('Please select a student');
            return;
        }

        if (!amount || amount <= 0) {
            setError('Please enter a valid amount');
            return;
        }

        try {
            setLoading(true);

            const paymentData = {
                studentId,
                amount,
                note: note.trim() || undefined,
            };

            await financeService.makePayment(collection.id, paymentData);

            setSuccess('Payment successful!');

            setTimeout(() => {
                onPaymentSuccess?.();
                handleClose();
            }, 1500);

        } catch (err) {
            console.error('Failed to make payment:', err);
            setError(err.message || 'Failed to process payment. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const isFormValid = studentId && amount > 0;

    return (
        <Modal
            open={open}
            onCancel={handleClose}
            title={`Make Payment - ${collection?.title}`}
            width={600}
            closeIcon={<CloseOutlined />}
            footer={[
                <Button key="cancel" onClick={handleClose} disabled={loading || !!success}>
                    Cancel
                </Button>,
                <Button
                    key="submit"
                    type="primary"
                    onClick={handleSubmit}
                    disabled={loading || !!success || !isFormValid}
                    style={{ backgroundColor: 'black' }}
                    icon={loading ? <LoadingOutlined /> : null}
                >
                    {loading ? 'Processing...' : 'Pay'}
                </Button>,
            ]}
        >
            <AnimatePresence mode="wait">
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
                            onClose={() => {
                                setError(null);
                                setSuccess(null);
                            }}
                            style={{ marginBottom: 16 }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                    <label htmlFor="studentId" style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Student <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                        id="studentId"
                        placeholder="Select a student"
                        value={studentId}
                        onChange={(value) => setStudentId(value)}
                        disabled={loading || !!success || loadingStudents}
                        loading={loadingStudents}
                        style={{ width: '100%' }}
                        options={students.map((student) => ({
                            value: student.id,
                            label: `${student.firstName} ${student.lastName}`,
                        }))}
                    />
                    <div style={{ marginTop: 8, color: 'rgba(0, 0, 0, 0.45)', fontSize: '14px' }}>
                        Select the student for this payment
                    </div>
                </div>

                <div>
                    <label htmlFor="amount" style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Amount (PLN) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <InputNumber
                        id="amount"
                        placeholder="0.00"
                        value={amount}
                        onChange={(value) => setAmount(value)}
                        disabled={loading || !!success}
                        min={0.01}
                        max={collection?.remainingAmount || 1000000}
                        precision={2}
                        step={0.01}
                        size="large"
                        style={{ width: '100%' }}
                        formatter={(value) => {
                            if (!value) return '';
                            const parts = value.toString().split('.');
                            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                            return parts.join('.');
                        }}
                        parser={(value) => value.replace(/,/g, '')}
                    />
                    <div style={{ marginTop: 8, color: 'rgba(0, 0, 0, 0.45)', fontSize: '14px' }}>
                        {collection?.remainingAmount > 0
                            ? `Remaining to collect: ${collection.remainingAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} PLN`
                            : 'Goal reached!'}
                    </div>
                </div>

                <div>
                    <label htmlFor="note" style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Note (Optional)
                    </label>
                    <TextArea
                        id="note"
                        placeholder="Add a note to this payment"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        disabled={loading || !!success}
                        maxLength={200}
                        rows={3}
                    />
                </div>
            </div>
        </Modal>
    );
}
