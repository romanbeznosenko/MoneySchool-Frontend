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
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import DashboardSider from './SideMenu';
import PaymentDialog from './collection/PaymentDialog';
import TransferToTreasurerDialog from './collection/TransferToTreasurerDialog';
import RefundDialog from './collection/RefundDialog';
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

    const { user, loading: userLoading } = useUser();
    const [collection, setCollection] = useState(null);
    const [paymentSummary, setPaymentSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isTreasurer, setIsTreasurer] = useState(false);
    const [collectionFiles, setCollectionFiles] = useState([]);
    const [loadingFiles, setLoadingFiles] = useState(false);

    useEffect(() => {
        const fetchCollectionDetails = async () => {
            try {
                setLoading(true);
                const summary = await financeService.getCollectionPaymentSummary(id);
                console.log('Payment summary response:', summary);
                setPaymentSummary(summary);

                // Map the payment summary data to collection format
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
                };

                setCollection(collectionData);
                console.log('Collection set:', collectionData);

                // Check if user is treasurer
                try {
                    const account = await financeService.getFinanceAccount();
                    setIsTreasurer(account.isTreasurerAccount);
                } catch (err) {
                    console.log('Could not fetch finance account:', err);
                    setIsTreasurer(false);
                }

                // Fetch collection files
                try {
                    setLoadingFiles(true);
                    const files = await financeService.getCollectionFiles(id);
                    setCollectionFiles(files);
                } catch (err) {
                    console.log('Could not fetch collection files:', err);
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
        // Refresh collection details after successful payment
        try {
            const summary = await financeService.getCollectionPaymentSummary(id);
            setPaymentSummary(summary);

            // Map the payment summary data to collection format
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
            };

            setCollection(collectionData);
        } catch (err) {
            console.error('Failed to refresh collection details:', err);
        }
    };

    const handleTransferSuccess = async () => {
        setTransferDialogOpen(false);
        // Refresh collection details after successful transfer
        try {
            const summary = await financeService.getCollectionPaymentSummary(id);
            setPaymentSummary(summary);

            // Map the payment summary data to collection format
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
            };

            setCollection(collectionData);
        } catch (err) {
            console.error('Failed to refresh collection details:', err);
        }
    };

    const handleRefundSuccess = async () => {
        setRefundDialogOpen(false);
        // Refresh collection details after successful refund
        try {
            const summary = await financeService.getCollectionPaymentSummary(id);
            setPaymentSummary(summary);

            // Map the payment summary data to collection format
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
            };

            setCollection(collectionData);
        } catch (err) {
            console.error('Failed to refresh collection details:', err);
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
            case 'ARCHIVED':
                return 'default';
            default:
                return 'default';
        }
    };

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
                                        disabled={collection?.status !== 'ACTIVE'}
                                        style={{
                                            backgroundColor: collection?.status === 'ACTIVE' ? '#1890ff' : undefined,
                                            borderColor: collection?.status === 'ACTIVE' ? '#1890ff' : undefined
                                        }}
                                    >
                                        Make Payment
                                    </Button>
                                    {isTreasurer && collection?.totalCollected > 0 && (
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
                                                                • Uploaded: {new Date(file.uploadedAt).toLocaleDateString()}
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
        </Layout>
    );
}
