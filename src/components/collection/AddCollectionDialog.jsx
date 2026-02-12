import { useState, useEffect } from 'react';
import { Modal, Input, Button, Alert, InputNumber, Select, Upload, DatePicker } from 'antd';
import { CloseOutlined, LoadingOutlined, UploadOutlined, InboxOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { financeService } from '../../services/financeService';
import { classService } from '../../services/classService';

const { TextArea } = Input;
const { Dragger } = Upload;

export default function AddCollectionDialog({ open, onClose, onCollectionAdded }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [goal, setGoal] = useState(null);
    const [deadline, setDeadline] = useState(null);
    const [classId, setClassId] = useState(null);
    const [classes, setClasses] = useState([]);
    const [loadingClasses, setLoadingClasses] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [fileList, setFileList] = useState([]);

    useEffect(() => {
        if (open) {
            fetchTreasurerClasses();
        }
    }, [open]);

    const fetchTreasurerClasses = async () => {
        try {
            setLoadingClasses(true);
            const response = await classService.getUserClasses(1, 100, true);
            setClasses(response.classes || []);
        } catch (err) {
            console.error('Failed to fetch treasurer classes:', err);
            setError('Failed to load your classes. You must be a treasurer to create collections.');
        } finally {
            setLoadingClasses(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            setTitle('');
            setDescription('');
            setGoal(null);
            setDeadline(null);
            setClassId(null);
            setError(null);
            setSuccess(null);
            setFileList([]);
            onClose();
        }
    };

    const handleSubmit = async () => {
        setError(null);
        setSuccess(null);

        if (!title.trim()) {
            setError('Please enter a collection title');
            return;
        }

        if (!goal || goal <= 0) {
            setError('Please enter a valid goal amount');
            return;
        }

        if (!classId) {
            setError('Please select a class');
            return;
        }

        try {
            setLoading(true);

            const collectionData = {
                title: title.trim(),
                description: description.trim(),
                goal: goal,
                deadline: deadline ? deadline.toISOString() : null,
                classId: classId,
            };

            const response = await financeService.createCollection(collectionData);

            // Upload files if any
            if (fileList.length > 0 && response?.collectionId) {
                try {
                    const files = fileList.map(file => file.originFileObj);
                    await financeService.uploadCollectionFiles(response.collectionId, files);
                } catch (uploadError) {
                    console.error('Failed to upload files:', uploadError);
                    setError('Collection created but some files failed to upload.');
                    setLoading(false);
                    return;
                }
            }

            setSuccess('Collection created successfully!');

            setTimeout(() => {
                onCollectionAdded?.(response);
                handleClose();
            }, 1500);

        } catch (err) {
            console.error('Failed to create collection:', err);
            setError(err.message || 'Failed to create collection. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const isFormValid = title.trim() && goal > 0 && classId;

    return (
        <Modal
            open={open}
            onCancel={handleClose}
            title="Create New Collection"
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
                    {loading ? 'Creating...' : 'Create Collection'}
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
                    <label htmlFor="title" style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Collection Title <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Input
                        id="title"
                        placeholder="e.g., Field Trip to Science Museum"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        disabled={loading || !!success}
                        maxLength={100}
                        autoFocus
                    />
                </div>

                <div>
                    <label htmlFor="description" style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Description
                    </label>
                    <TextArea
                        id="description"
                        placeholder="Describe the purpose of this collection"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={loading || !!success}
                        maxLength={500}
                        rows={3}
                    />
                </div>

                <div>
                    <label htmlFor="goal" style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Goal Amount (PLN) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <InputNumber
                        id="goal"
                        placeholder="1000"
                        value={goal}
                        onChange={(value) => setGoal(value)}
                        disabled={loading || !!success}
                        min={1}
                        max={1000000}
                        precision={0}
                        style={{ width: '100%' }}
                        formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                    />
                    <div style={{ marginTop: 8, color: 'rgba(0, 0, 0, 0.45)', fontSize: '14px' }}>
                        Enter the total amount to collect
                    </div>
                </div>

                <div>
                    <label htmlFor="deadline" style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Deadline
                    </label>
                    <DatePicker
                        id="deadline"
                        placeholder="Select deadline date"
                        value={deadline}
                        onChange={(date) => setDeadline(date)}
                        disabled={loading || !!success}
                        style={{ width: '100%' }}
                        showTime={{ format: 'HH:mm' }}
                        format="DD.MM.YYYY HH:mm"
                        disabledDate={(current) => current && current.valueOf() < Date.now()}
                    />
                    <div style={{ marginTop: 8, color: 'rgba(0, 0, 0, 0.45)', fontSize: '14px' }}>
                        Set a deadline for when this collection should be completed
                    </div>
                </div>

                <div>
                    <label htmlFor="classId" style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Class <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                        id="classId"
                        placeholder="Select a class"
                        value={classId}
                        onChange={(value) => setClassId(value)}
                        disabled={loading || !!success || loadingClasses}
                        loading={loadingClasses}
                        style={{ width: '100%' }}
                        options={classes.map((cls) => ({
                            value: cls.id,
                            label: cls.name,
                        }))}
                    />
                    <div style={{ marginTop: 8, color: 'rgba(0, 0, 0, 0.45)', fontSize: '14px' }}>
                        Only classes where you are a treasurer are shown
                    </div>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: 8, color: 'rgba(0, 0, 0, 0.85)' }}>
                        Attachments (Optional)
                    </label>
                    <Dragger
                        fileList={fileList}
                        onChange={({ fileList: newFileList }) => setFileList(newFileList)}
                        beforeUpload={() => false}
                        disabled={loading || !!success}
                        multiple
                        maxCount={5}
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xlsx,.xls"
                    >
                        <p className="ant-upload-drag-icon">
                            <InboxOutlined />
                        </p>
                        <p className="ant-upload-text">Click or drag files to upload</p>
                        <p className="ant-upload-hint">
                            Support for PDF, Word, Excel, and image files (max 5 files)
                        </p>
                    </Dragger>
                    <div style={{ marginTop: 8, color: 'rgba(0, 0, 0, 0.45)', fontSize: '14px' }}>
                        Attach documents, receipts, or other relevant files
                    </div>
                </div>
            </div>
        </Modal>
    );
}
