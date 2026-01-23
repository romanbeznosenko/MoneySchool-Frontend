import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Layout,
    Card,
    Typography,
    Button,
    Spin,
    Descriptions,
    Tag,
    Empty,
    Space,
} from 'antd';
import {
    LogoutOutlined,
    PlusCircleOutlined,
    PlusOutlined,
    BankOutlined,
    SendOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import DashboardSider from '../SideMenu';
import CreateFinanceAccountDialog from './CreateFinanceAccountDialog';
import TopUpFinanceAccountDialog from './TopUpFinanceAccountDialog';
import ExternalPaymentDialog from './ExternalPaymentDialog';
import { useUser } from '../../hooks/useUser';
import { financeService } from '../../services/financeService';
import { formatIBAN } from '../../utils/ibanUtils';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

export default function FinanceAccountPage({ onLogout }) {
    const navigate = useNavigate();
    const { user } = useUser();
    const [selectedMenu, setSelectedMenu] = useState('finance-account');

    const [financeAccount, setFinanceAccount] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [topUpDialogOpen, setTopUpDialogOpen] = useState(false);
    const [externalPaymentDialogOpen, setExternalPaymentDialogOpen] = useState(false);

    useEffect(() => {
        fetchFinanceAccount();
    }, []);

    const fetchFinanceAccount = async () => {
        try {
            setLoading(true);
            setError(null);
            const account = await financeService.getFinanceAccount();
            setFinanceAccount(account);
        } catch (err) {
            console.error('Finance account fetch error:', err);
            setError(err.message || 'Failed to load finance account');
            setFinanceAccount(null);
        } finally {
            setLoading(false);
        }
    };

    const handleAccountCreated = () => {
        setCreateDialogOpen(false);
        fetchFinanceAccount();
    };

    const handleAccountToppedUp = () => {
        setTopUpDialogOpen(false);
        fetchFinanceAccount();
    };

    const handleExternalPaymentSuccess = () => {
        setExternalPaymentDialogOpen(false);
        fetchFinanceAccount();
    };

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <DashboardSider
                user={user}
                selectedMenu={selectedMenu}
                setSelectedMenu={setSelectedMenu}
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
                    <Title level={4} style={{ margin: 0, fontWeight: 600 }}>
                        Finance Account
                    </Title>
                    <Button
                        icon={<LogoutOutlined />}
                        onClick={onLogout}
                        style={{ borderColor: '#d9d9d9' }}
                    >
                        Logout
                    </Button>
                </Header>

                <Content style={{ padding: '24px', background: '#fafafa', display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: '70%' }}>
                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '64px 0' }}>
                                <Spin size="large" />
                            </div>
                        ) : error || !financeAccount ? (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                            >
                                <Card
                                    style={{
                                        borderRadius: 25,
                                        textAlign: 'center',
                                        padding: '32px',
                                    }}
                                >
                                    <Empty
                                        image={<BankOutlined style={{ fontSize: 64, color: '#d9d9d9' }} />}
                                        description={
                                            <Space direction="vertical" size="small">
                                                <Text strong style={{ fontSize: 18 }}>
                                                    No Finance Account Found
                                                </Text>
                                                <Text type="secondary">
                                                    Create a finance account to manage your transactions and payments
                                                </Text>
                                            </Space>
                                        }
                                    >
                                        <Button
                                            type="primary"
                                            size="large"
                                            icon={<PlusOutlined />}
                                            onClick={() => setCreateDialogOpen(true)}
                                            style={{
                                                background: '#000',
                                                borderColor: '#000',
                                                marginTop: 16,
                                            }}
                                        >
                                            Create Finance Account
                                        </Button>
                                    </Empty>
                                </Card>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                            >
                                <Card
                                    title={
                                        <Space>
                                            <BankOutlined style={{ fontSize: 24 }} />
                                            <Title level={4} style={{ margin: 0 }}>
                                                Account Details
                                            </Title>
                                        </Space>
                                    }
                                    extra={
                                        <Space>
                                            <Button
                                                type="primary"
                                                icon={<PlusCircleOutlined />}
                                                onClick={() => setTopUpDialogOpen(true)}
                                                style={{
                                                    background: '#000',
                                                    borderColor: '#000',
                                                }}
                                            >
                                                Top Up Account
                                            </Button>
                                            {financeAccount.isTreasurerAccount && (
                                                <Button
                                                    type="default"
                                                    icon={<SendOutlined />}
                                                    onClick={() => setExternalPaymentDialogOpen(true)}
                                                    style={{
                                                        borderColor: '#000',
                                                        color: '#000',
                                                    }}
                                                >
                                                    External Payment
                                                </Button>
                                            )}
                                        </Space>
                                    }
                                    style={{
                                        borderRadius: 25,
                                        marginBottom: 24,
                                    }}
                                >
                                    <Descriptions column={1} bordered>
                                        <Descriptions.Item label="Account ID">
                                            <Text code>{financeAccount.id}</Text>
                                        </Descriptions.Item>
                                        {financeAccount.iban && (
                                            <Descriptions.Item label="IBAN">
                                                <Text copyable code style={{ fontSize: 14 }}>
                                                    {formatIBAN(financeAccount.iban)}
                                                </Text>
                                            </Descriptions.Item>
                                        )}
                                        <Descriptions.Item label="Current Balance">
                                            <Text strong style={{ fontSize: 16, color: '#52c41a' }}>
                                                {financeAccount.balance?.toLocaleString('pl-PL', {
                                                    style: 'currency',
                                                    currency: 'PLN',
                                                })}
                                            </Text>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Account Type">
                                            <Tag color={financeAccount.isTreasurerAccount ? 'blue' : 'green'}>
                                                {financeAccount.isTreasurerAccount ? 'TREASURER ACCOUNT' : 'PERSONAL ACCOUNT'}
                                            </Tag>
                                        </Descriptions.Item>
                                    </Descriptions>
                                </Card>

                                <Card
                                    title="Additional Information"
                                    style={{
                                        borderRadius: 25,
                                    }}
                                >
                                    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                                        <div>
                                            <Text type="secondary">Account Status</Text>
                                            <br />
                                            <Tag color="green">ACTIVE</Tag>
                                        </div>
                                        {financeAccount.isTreasurerAccount && (
                                            <div>
                                                <Text type="secondary">Treasurer Privileges</Text>
                                                <br />
                                                <Text>This account can create and manage class collections</Text>
                                            </div>
                                        )}
                                    </Space>
                                </Card>
                            </motion.div>
                        )}
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
                    School Money ©{new Date().getFullYear()}
                </Footer>
            </Layout>

            <CreateFinanceAccountDialog
                open={createDialogOpen}
                onClose={() => setCreateDialogOpen(false)}
                onAccountCreated={handleAccountCreated}
            />

            <TopUpFinanceAccountDialog
                open={topUpDialogOpen}
                onClose={() => setTopUpDialogOpen(false)}
                onAccountUpdated={handleAccountToppedUp}
                account={financeAccount}
            />

            <ExternalPaymentDialog
                open={externalPaymentDialogOpen}
                onClose={() => setExternalPaymentDialogOpen(false)}
                onPaymentSuccess={handleExternalPaymentSuccess}
                account={financeAccount}
            />
        </Layout>
    );
}
