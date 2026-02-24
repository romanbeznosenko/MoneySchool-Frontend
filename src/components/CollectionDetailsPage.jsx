import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Layout,
    Card,
    Typography,
    Button,
    Spin,
    Space,
    Progress,
    Statistic,
    Row,
    Col,
    List,
    Avatar,
    Tag,
    Empty,
    message,
    Modal,
    Upload,
} from 'antd';
import {
    ArrowLeftOutlined,
    WalletOutlined,
    TeamOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    LogoutOutlined,
    PlusOutlined,
    SwapOutlined,
    RollbackOutlined,
    FileOutlined,
    DownloadOutlined,
    StopOutlined,
    DollarOutlined,
    FilePdfOutlined,
    CalendarOutlined,
    UserOutlined,
    UploadOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import DashboardSider from './SideMenu';
import PaymentDialog from './collection/PaymentDialog';
import TransferToTreasurerDialog from './collection/TransferToTreasurerDialog';
import RefundDialog from './collection/RefundDialog';
import TreasurerContributionDialog from './collection/TreasurerContributionDialog';
import { useUser } from '../hooks/useUser';
import { financeService } from '../services/financeService';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

export default function CollectionDetailsPage({ onLogout }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [selectedMenu, setSelectedMenu] = useState('collections');
    const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
    const [transferDialogOpen, setTransferDialogOpen] = useState(false);
    const [refundDialogOpen, setRefundDialogOpen] = useState(false);
    const [treasurerContribDialogOpen, setTreasurerContribDialogOpen] = useState(false);

    const { user, loading: userLoading } = useUser();
    const [collection, setCollection] = useState(null);
    const [paymentSummary, setPaymentSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isTreasurer, setIsTreasurer] = useState(false);
    const [collectionFiles, setCollectionFiles] = useState([]);
    const [loadingFiles, setLoadingFiles] = useState(false);
    const [closingCollection, setClosingCollection] = useState(false);
    const [downloadingReport, setDownloadingReport] = useState(false);
    const [uploadingFiles, setUploadingFiles] = useState(false);

    const refreshCollectionData = async () => {
        try {
            const summary = await financeService.getCollectionPaymentSummary(id);
            setPaymentSummary(summary);

            const collectionData = {
                id: summary.collectionId,
                title: summary.collectionTitle,
                description: summary.description || '',
                goal: summary.totalGoal,
                totalCollected: summary.totalCollected,
                remainingAmount: summary.remainingAmount,
                status: summary.status,
                totalStudentsCount: summary.totalStudents,
                studentsPaidInFullCount: summary.studentsPaidInFull,
                perStudentGoal: summary.perStudentGoal,
                deadline: summary.deadline,
            };

            setCollection(collectionData);
        } catch (err) {
            console.error('Failed to refresh collection details:', err);
        }
    };

    useEffect(() => {
        const fetchCollectionDetails = async () => {
            try {
                setLoading(true);
                const summary = await financeService.getCollectionPaymentSummary(id);
                setPaymentSummary(summary);

                const collectionData = {
                    id: summary.collectionId,
                    title: summary.collectionTitle,
                    description: summary.description || '',
                    goal: summary.totalGoal,
                    totalCollected: summary.totalCollected,
                    remainingAmount: summary.remainingAmount,
                    status: summary.status,
                    totalStudentsCount: summary.totalStudents,
                    studentsPaidInFullCount: summary.studentsPaidInFull,
                    perStudentGoal: summary.perStudentGoal,
                    deadline: summary.deadline,
                };

                setCollection(collectionData);

                try {
                    const account = await financeService.getFinanceAccount();
                    setIsTreasurer(account.isTreasurerAccount);
                } catch (err) {
                    setIsTreasurer(false);
                }

                try {
                    setLoadingFiles(true);
                    const files = await financeService.getCollectionFiles(id);
                    setCollectionFiles(files);
                } catch (err) {
                    setCollectionFiles([]);
                } finally {
                    setLoadingFiles(false);
                }
            } catch (err) {
                console.error('Failed to fetch collection details:', err);
                setError(err.message || 'Failed to load collection details');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchCollectionDetails();
        }
    }, [id]);

    const handleBack = () => {
        navigate('/collections');
    };

    const handlePaymentSuccess = async () => {
        await refreshCollectionData();
    };

    const handleTransferSuccess = async () => {
        setTransferDialogOpen(false);
        await refreshCollectionData();
    };

    const handleRefundSuccess = async () => {
        setRefundDialogOpen(false);
        await refreshCollectionData();
    };

    const handleTreasurerContribSuccess = async () => {
        setTreasurerContribDialogOpen(false);
        await refreshCollectionData();
    };

    const handleCloseCollection = () => {
        Modal.confirm({
            title: 'Close Collection',
            content: (
                <div>
                    <p>Are you sure you want to close this collection?</p>
                    <p style={{ color: '#ff4d4f', fontWeight: 600 }}>
                        All collected funds will be automatically refunded to the parents who paid.
                    </p>
                    <p>This action cannot be undone.</p>
                </div>
            ),
            okText: 'Close & Refund All',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    setClosingCollection(true);
                    await financeService.closeCollection(id);
                    message.success('Collection closed. All payments have been refunded.');
                    await refreshCollectionData();
                } catch (err) {
                    console.error('Failed to close collection:', err);
                    message.error(err.message || 'Failed to close collection');
                } finally {
                    setClosingCollection(false);
                }
            },
        });
    };

    const handleDownloadReport = async () => {
        try {
            setDownloadingReport(true);
            await financeService.downloadCollectionReport(id);
            message.success('Report downloaded successfully');
        } catch (err) {
            console.error('Failed to download report:', err);
            message.error('Failed to download report');
        } finally {
            setDownloadingReport(false);
        }
    };

    const handleDownloadFile = async (fileId, fileName) => {
        try {
            await financeService.downloadCollectionFile(id, fileId, fileName);
            message.success(`Downloading ${fileName}...`);
        } catch (err) {
            console.error('Failed to download file:', err);
            message.error('Failed to download file');
        }
    };

    const handleUploadFiles = async (fileList) => {
        try {
            setUploadingFiles(true);
            await financeService.uploadCollectionFiles(id, fileList);
            message.success('Files uploaded successfully');
            const files = await financeService.getCollectionFiles(id);
            setCollectionFiles(files);
        } catch (err) {
            console.error('Failed to upload files:', err);
            message.error('Failed to upload files');
        } finally {
            setUploadingFiles(false);
        }
    };

    if (userLoading || loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <Spin size="large" />
            </div>
        );
    }

    if (error) {
        return (
            <Layout style={{ minHeight: '100vh' }}>
                <DashboardSider
                    selectedMenu={selectedMenu}
                    setSelectedMenu={setSelectedMenu}
                    user={user}
                    onLogout={onLogout}
                />
                <Layout>
                    <Content style={{ margin: '24px' }}>
                        <Card>
                            <Empty description={error} />
                            <div style={{ textAlign: 'center', marginTop: 16 }}>
                                <Button onClick={handleBack}>Back to Collections</Button>
                            </div>
                        </Card>
                    </Content>
                </Layout>
            </Layout>
        );
    }

    const progress = collection?.goal > 0
        ? Math.min((collection.totalCollected / collection.goal) * 100, 100)
        : 0;

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE':
                return 'processing';
            case 'GOAL_REACHED':
                return 'success';
            case 'CLOSED':
                return 'error';
            case 'ARCHIVED':
                return 'default';
            default:
                return 'default';
        }
    };

    const isDeadlinePassed = collection?.deadline && new Date(collection.deadline) < new Date();
    const isCollectionActive = collection?.status === 'ACTIVE';

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <DashboardSider
                selectedMenu={selectedMenu}
                setSelectedMenu={setSelectedMenu}
                user={user}
                onLogout={onLogout}
            />

            <Layout style={{ marginLeft: 240 }}>
                <Header
                    style={{
                        background: '#fff',
                        padding: '0 24px',
                        borderBottom: '1px solid #f0f0f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <Button
                            icon={<ArrowLeftOutlined />}
                            onClick={handleBack}
                        >
                            Back
                        </Button>
                        <Title level={4} style={{ margin: 0, fontWeight: 600 }}>
                            Collection Details
                        </Title>
                    </div>
                    <Button
                        icon={<LogoutOutlined />}
                        onClick={onLogout}
                        style={{
                            borderColor: '#d9d9d9',
                        }}
                    >
                        Logout
                    </Button>
                </Header>

                <Content style={{ padding: '24px', background: '#fafafa', display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: '70%' }}>
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Card
                                variant="outlined"
                            style={{
                                borderRadius: 8,
                                marginBottom: 24,
                                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <Title level={3} style={{ margin: 0, marginBottom: 8 }}>
                                        {collection?.title}
                                    </Title>
                                    <Text type="secondary">{collection?.description}</Text>
                                </div>
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0, flexWrap: 'wrap' }}>
                                    <Button
                                        type="primary"
                                        size="large"
                                        icon={<PlusOutlined />}
                                        onClick={() => setPaymentDialogOpen(true)}
                                        disabled={!isCollectionActive}
                                        style={{
                                            backgroundColor: isCollectionActive ? '#1890ff' : undefined,
                                            borderColor: isCollectionActive ? '#1890ff' : undefined
                                        }}
                                    >
                                        Make Payment
                                    </Button>
                                    {isTreasurer && (
                                        <>
                                            {isCollectionActive && (
                                                <Button
                                                    type="default"
                                                    size="large"
                                                    icon={<DollarOutlined />}
                                                    onClick={() => setTreasurerContribDialogOpen(true)}
                                                    style={{
                                                        borderColor: '#52c41a',
                                                        color: '#52c41a',
                                                    }}
                                                >
                                                    Add Own Funds
                                                </Button>
                                            )}
                                            {collection?.totalCollected > 0 && (
                                                <>
                                                    <Button
                                                        type="default"
                                                        size="large"
                                                        icon={<SwapOutlined />}
                                                        onClick={() => setTransferDialogOpen(true)}
                                                        style={{
                                                            borderColor: '#000',
                                                            color: '#000',
                                                        }}
                                                    >
                                                        Transfer to Treasurer
                                                    </Button>
                                                    <Button
                                                        type="default"
                                                        size="large"
                                                        icon={<RollbackOutlined />}
                                                        onClick={() => setRefundDialogOpen(true)}
                                                        style={{
                                                            borderColor: '#ff4d4f',
                                                            color: '#ff4d4f',
                                                        }}
                                                    >
                                                        Refund
                                                    </Button>
                                                </>
                                            )}
                                            {isCollectionActive && (
                                                <Button
                                                    type="default"
                                                    size="large"
                                                    icon={<StopOutlined />}
                                                    onClick={handleCloseCollection}
                                                    loading={closingCollection}
                                                    danger
                                                >
                                                    Close Collection
                                                </Button>
                                            )}
                                        </>
                                    )}
                                    <Tag color={getStatusColor(collection?.status)} style={{ fontSize: 14, padding: '4px 12px' }}>
                                        {collection?.status}
                                    </Tag>
                                </div>
                            </div>

                            <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
                                <Col xs={24} sm={12} md={6}>
                                    <Statistic
                                        title="Goal"
                                        value={collection?.goal || 0}
                                        suffix="PLN"
                                        prefix={<WalletOutlined />}
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={6}>
                                    <Statistic
                                        title="Collected"
                                        value={collection?.totalCollected || 0}
                                        suffix="PLN"
                                        valueStyle={{ color: '#3f8600' }}
                                        prefix={<CheckCircleOutlined />}
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={6}>
                                    <Statistic
                                        title="Remaining"
                                        value={collection?.remainingAmount || 0}
                                        suffix="PLN"
                                        prefix={<ClockCircleOutlined />}
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={6}>
                                    <Statistic
                                        title="Students Paid"
                                        value={collection?.studentsPaidInFullCount || 0}
                                        suffix={`/ ${collection?.totalStudentsCount || 0}`}
                                        prefix={<TeamOutlined />}
                                    />
                                </Col>
                            </Row>

                            {/* Per-student goal - visible for regular users */}
                            {collection?.perStudentGoal && (
                                <div style={{
                                    marginBottom: 16,
                                    padding: '12px 16px',
                                    background: '#e6f7ff',
                                    borderRadius: 8,
                                    border: '1px solid #91d5ff',
                                }}>
                                    <Space>
                                        <UserOutlined style={{ color: '#1890ff' }} />
                                        <Text strong style={{ color: '#1890ff', fontSize: 16 }}>
                                            Per student: {collection.perStudentGoal.toFixed(2)} PLN
                                        </Text>
                                    </Space>
                                </div>
                            )}

                            {/* Deadline info */}
                            {collection?.deadline && (
                                <div style={{
                                    marginBottom: 16,
                                    padding: '12px 16px',
                                    background: isDeadlinePassed ? '#fff2f0' : '#f6ffed',
                                    borderRadius: 8,
                                    border: `1px solid ${isDeadlinePassed ? '#ffccc7' : '#b7eb8f'}`,
                                }}>
                                    <Space>
                                        <CalendarOutlined style={{ color: isDeadlinePassed ? '#ff4d4f' : '#52c41a' }} />
                                        <Text strong style={{ color: isDeadlinePassed ? '#ff4d4f' : '#52c41a' }}>
                                            Deadline: {new Date(collection.deadline).toLocaleDateString('pl-PL', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                            {isDeadlinePassed && ' (EXPIRED)'}
                                        </Text>
                                    </Space>
                                </div>
                            )}

                            <div>
                                <Text strong>Progress: {progress.toFixed(0)}%</Text>
                                <Progress
                                    percent={progress}
                                    status={collection?.status === 'GOAL_REACHED' ? 'success' : 'active'}
                                    style={{ marginTop: 8 }}
                                />
                            </div>

                            {collection?.class && (
                                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                                    <Text type="secondary">
                                        Class: <Text strong>{collection.class.name}</Text>
                                    </Text>
                                </div>
                            )}

                            {collection?.goalReachedAt && (
                                <div style={{ marginTop: 8 }}>
                                    <Text type="secondary">
                                        Goal reached on: <Text strong>{new Date(collection.goalReachedAt).toLocaleDateString()}</Text>
                                    </Text>
                                </div>
                            )}
                        </Card>

                        <Card
                            bordered={false}
                            title="Student Payment Details"
                            extra={
                                <Button
                                    icon={<FilePdfOutlined />}
                                    onClick={handleDownloadReport}
                                    loading={downloadingReport}
                                >
                                    Download PDF Report
                                </Button>
                            }
                            style={{
                                borderRadius: 8,
                                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
                                marginBottom: 24,
                            }}
                        >
                            {!paymentSummary?.students || paymentSummary.students.length === 0 ? (
                                <Empty description="No student payment data available" />
                            ) : (
                                <List
                                    itemLayout="horizontal"
                                    dataSource={paymentSummary.students}
                                    renderItem={(item) => (
                                        <List.Item
                                            actions={[
                                                <Tag color={item.isPaidInFull ? 'success' : 'warning'}>
                                                    {item.isPaidInFull ? 'Paid in Full' : 'Partial'}
                                                </Tag>,
                                            ]}
                                        >
                                            <List.Item.Meta
                                                avatar={
                                                    <Avatar
                                                        src={item.studentAvatar}
                                                        style={{ backgroundColor: '#87d068' }}
                                                    >
                                                        {item.studentFirstName?.[0]}{item.studentLastName?.[0]}
                                                    </Avatar>
                                                }
                                                title={`${item.studentFirstName} ${item.studentLastName}`}
                                                description={
                                                    <Space direction="vertical" size={4}>
                                                        <Text type="secondary">
                                                            Amount Paid: <Text strong>{item.amountPaid || 0} PLN</Text> / {item.perStudentGoal} PLN
                                                        </Text>
                                                        <Text type="secondary">
                                                            Remaining: <Text strong>{item.remainingAmount || 0} PLN</Text>
                                                        </Text>
                                                        {item.recentContributions && item.recentContributions.length > 0 && (
                                                            <div style={{ marginTop: 8 }}>
                                                                <Text type="secondary" style={{ fontSize: 12 }}>
                                                                    Recent: {item.recentContributions.slice(0, 3).map((c, idx) => (
                                                                        <span key={idx}>
                                                                            {c.amount} PLN ({new Date(c.createdAt).toLocaleDateString()})
                                                                            {idx < Math.min(item.recentContributions.length - 1, 2) && ', '}
                                                                        </span>
                                                                    ))}
                                                                </Text>
                                                            </div>
                                                        )}
                                                    </Space>
                                                }
                                            />
                                        </List.Item>
                                    )}
                                />
                            )}
                        </Card>

                        <Card
                            bordered={false}
                            title="Attachments"
                            extra={
                                isTreasurer && (
                                    <Upload
                                        multiple
                                        showUploadList={false}
                                        beforeUpload={(file, fileList) => {
                                            if (file === fileList[fileList.length - 1]) {
                                                handleUploadFiles(fileList);
                                            }
                                            return false;
                                        }}
                                    >
                                        <Button icon={<UploadOutlined />} loading={uploadingFiles}>
                                            Upload Files
                                        </Button>
                                    </Upload>
                                )
                            }
                            style={{
                                borderRadius: 8,
                                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
                            }}
                        >
                            {loadingFiles ? (
                                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                                    <Spin />
                                </div>
                            ) : !collectionFiles || collectionFiles.length === 0 ? (
                                <Empty description="No attachments available" />
                            ) : (
                                <List
                                    itemLayout="horizontal"
                                    dataSource={collectionFiles}
                                    renderItem={(file) => (
                                        <List.Item
                                            actions={[
                                                <Button
                                                    type="link"
                                                    icon={<DownloadOutlined />}
                                                    onClick={() => handleDownloadFile(file.fileId, file.fileName)}
                                                >
                                                    Download
                                                </Button>,
                                            ]}
                                        >
                                            <List.Item.Meta
                                                avatar={<FileOutlined style={{ fontSize: 24, color: '#1890ff' }} />}
                                                title={file.fileName}
                                                description={
                                                    <Space>
                                                        <Text type="secondary">
                                                            {file.fileSize ? `${(file.fileSize / 1024).toFixed(2)} KB` : 'Unknown size'}
                                                        </Text>
                                                        {file.uploadedAt && (
                                                            <Text type="secondary">
                                                                Uploaded: {new Date(file.uploadedAt).toLocaleDateString()}
                                                            </Text>
                                                        )}
                                                    </Space>
                                                }
                                            />
                                        </List.Item>
                                    )}
                                />
                            )}
                        </Card>
                        </motion.div>
                    </div>
                </Content>
            </Layout>

            <PaymentDialog
                open={paymentDialogOpen}
                onClose={() => setPaymentDialogOpen(false)}
                onPaymentSuccess={handlePaymentSuccess}
                collection={collection}
            />

            <TransferToTreasurerDialog
                open={transferDialogOpen}
                onClose={() => setTransferDialogOpen(false)}
                onTransferSuccess={handleTransferSuccess}
                collection={collection}
            />

            <RefundDialog
                open={refundDialogOpen}
                onClose={() => setRefundDialogOpen(false)}
                onRefundSuccess={handleRefundSuccess}
                collection={collection}
            />

            <TreasurerContributionDialog
                open={treasurerContribDialogOpen}
                onClose={() => setTreasurerContribDialogOpen(false)}
                onSuccess={handleTreasurerContribSuccess}
                collection={collection}
            />
        </Layout>
    );
}
