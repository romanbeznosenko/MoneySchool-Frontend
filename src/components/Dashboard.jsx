import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Layout,
    Card,
    Typography,
    Button,
    Row,
    Col,
    Tabs,
    Tag,
    Spin,
    Space,
    List,
    Avatar,
} from 'antd';
import {
    LogoutOutlined,
    PlusOutlined,
    UserAddOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import StudentCard, { getInitialsFromName } from './student/StudentCard';
import AddStudentDialog from './student/AddStudentDialog';
import StudentDetailsDialog from './student/StudentDetailsDialog';
import ClassCard from './class/ClassCard';
import AddClassDialog from './class/AddClassDialog';
import JoinClassDialog from './class/JoinClassDialog';
import ClassDetailsDialog from './class/ClassDetailsDialog';
import DashboardSider from './SideMenu';
import { useUser } from './../hooks/useUser';
import { useStudents } from './../hooks/useStudents';
import { useClasses } from './../hooks/useClasses';
import { financeService } from '../services/financeService';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
        opacity: 1,
        y: 0,
        transition: {
            delay: i * 0.1,
            duration: 0.5,
        },
    }),
};

export default function Dashboard({ onLogout }) {
    // All hooks first
    const navigate = useNavigate();
    const [selectedMenu, setSelectedMenu] = useState('dashboard');
    const [classesTab, setClassesTab] = useState('all');
    const [addStudentDialogOpen, setAddStudentDialogOpen] = useState(false);
    const [addClassDialogOpen, setAddClassDialogOpen] = useState(false);
    const [joinClassDialogOpen, setJoinClassDialogOpen] = useState(false);
    const [studentDetailsDialogOpen, setStudentDetailsDialogOpen] = useState(false);
    const [classDetailsDialogOpen, setClassDetailsDialogOpen] = useState(false);

    const { user, loading, error } = useUser();

    const {
        students,
        loading: studentsLoading,
        selectedStudent,
        setSelectedStudent,
        handleStudentClick: handleStudentClickBase,
        handleStudentAdded,
        handleStudentEdit,
        handleStudentDelete,
    } = useStudents(user);

    const {
        classes,
        loading: classesLoading,
        selectedClass,
        setSelectedClass,
        treasurerClassesCount,
        handleClassClick: handleClassClickBase,
        handleClassAdded,
        handleClassEdit,
        handleClassDelete,
    } = useClasses(user, classesTab === 'all' ? 0 : 1);

    // Finance account hooks
    const [financeAccount, setFinanceAccount] = useState(null);
    const [financeLoading, setFinanceLoading] = useState(true);
    const [financeError, setFinanceError] = useState(null);

    useEffect(() => {
        const fetchFinanceAccount = async () => {
            try {
                setFinanceLoading(true);
                const account = await financeService.getFinanceAccount();
                setFinanceAccount(account);
            } catch (err) {
                setFinanceError(err.message || 'Failed to load finance account');
            } finally {
                setFinanceLoading(false);
            }
        };

        fetchFinanceAccount();
    }, []);

    const [collections, setCollections] = useState([]);
    const [collectionsLoading, setCollectionsLoading] = useState(true);
    const [collectionsError, setCollectionsError] = useState(null);

    useEffect(() => {
        const fetchCollections = async () => {
            try {
                setCollectionsLoading(true);
                const data = await financeService.getCollections({ limit: 5 });
                setCollections(data);
            } catch (err) {
                setCollectionsError(err.message || 'Failed to load collections');
            } finally {
                setCollectionsLoading(false);
            }
        };

        fetchCollections();
    }, []);

    const [transactions, setTransactions] = useState([]);
    const [transactionsLoading, setTransactionsLoading] = useState(true);
    const [transactionsError, setTransactionsError] = useState(null);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                setTransactionsLoading(true);
                const data = await financeService.getMyContributions({ page: 0, limit: 10 });
                setTransactions(data);
            } catch (err) {
                setTransactionsError(err.message || 'Failed to load transactions');
            } finally {
                setTransactionsLoading(false);
            }
        };

        fetchTransactions();
    }, []);

    const handleStudentClick = (student) => {
        handleStudentClickBase(student);
        setStudentDetailsDialogOpen(true);
    };

    const handleClassClick = (classItem) => {
        handleClassClickBase(classItem);
        setClassDetailsDialogOpen(true);
    };

    // Early returns for loading/error can come after all hooks
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh'
            }}>
                <Spin size="large" />
            </div>
        );
    }

    if (error && !user) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                padding: '24px'
            }}>
                <Text type="danger">Failed to load user data: {error}</Text>
            </div>
        );
    }

    const tabItems = [
        {
            key: 'all',
            label: 'All Classes',
            children: null,
        },
        {
            key: 'treasurer',
            label: (
                <Space>
                    <span>My Treasurer Classes</span>
                    <Tag>{classesTab === 'treasurer' ? classes.length : treasurerClassesCount}</Tag>
                </Space>
            ),
            children: null,
        },
    ];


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
                        Dashboard
                    </Title>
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

                <Content style={{ padding: '16px', background: '#fafafa', display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: '100%', maxWidth: 1200, padding: '0 8px' }}>
                        <Row gutter={[16, 24]}>
                            <Col span={24}>
                                <Text
                                    style={{ fontSize: 'clamp(20px, 5vw, 24px)', fontWeight: 800 }}>
                                    Welcome back, {user?.name?.split(' ')[0] || 'User'}!
                                </Text>
                                <Text
                                    style={{ display: 'block', fontSize: 'clamp(14px, 4vw, 18px)', color: '#555', marginTop: 4 }}>
                                    Manage your children's finances the easy way
                                </Text>
                            </Col>
                            <Col xs={24} sm={24} md={8} lg={8}>
                                <Card
                                    hoverable
                                    onClick={() => navigate('/students')}
                                    style={{
                                        borderRadius: 25,
                                        textAlign: 'center',
                                        marginRight: 16,
                                        cursor: 'pointer',
                                    }}
                                >
                                    <Title level={4} style={{ margin: 0, textAlign: 'left', marginBottom: 8 }}>
                                        My Students
                                    </Title>
                                    <Text type="primary" style={{ textAlign: "left", display: "block" }}>
                                        {students.length} {students.length === 1 ? 'student' : 'students'}
                                    </Text>
                                    <Text type="primary" style={{ textAlign: 'left', display: 'block' }}>
                                        Manage Your Students
                                    </Text>
                                </Card>
                            </Col>
                            <Col span={8}>
                                <Card
                                    hoverable
                                    onClick={() => navigate('/collections')}
                                    style={{
                                        borderRadius: 25,
                                        textAlign: 'center',
                                        marginRight: 16,
                                        cursor: 'pointer',
                                    }}
                                >
                                    <Title level={4} style={{ margin: 0, textAlign: 'left', marginBottom: 8 }}>
                                        My Collections
                                    </Title>
                                    <Text type="primary" style={{ textAlign: "left", display: "block" }}>
                                        {collections.length} {collections.length === 1 ? 'collection' : 'collections'}
                                    </Text>
                                    <Text type="primary" style={{ textAlign: 'left', display: 'block' }}>
                                        Manage Your Collections
                                    </Text>
                                </Card>
                            </Col>
                            <Col span={8}>
                                <Card
                                    hoverable
                                    onClick={() => navigate('/finance-account')}
                                    style={{
                                        borderRadius: 25,
                                        textAlign: 'center',
                                        marginRight: 16,
                                        cursor: 'pointer',
                                    }}
                                >
                                    <Title level={4} style={{ margin: 0, textAlign: 'left', marginBottom: 8 }}>
                                        Account Balance
                                    </Title>

                                    {financeLoading ? (
                                        <div style={{ textAlign: 'center', padding: '32px 0' }}>
                                            <Spin />
                                        </div>
                                    ) : financeError ? (
                                        <Text type="danger" style={{ textAlign: 'left', display: 'block' }}>
                                            {financeError}
                                        </Text>
                                    ) : (
                                        <>
                                            <Text type="primary" style={{ textAlign: "left", display: "block" }}>
                                                {financeAccount?.balance?.toLocaleString('en-US', { style: 'currency', currency: 'PLN' })}
                                            </Text>
                                        </>
                                    )}

                                    <Text type="primary" style={{ textAlign: 'left', display: 'block' }}>
                                        Manage Your Account
                                    </Text>
                                </Card>
                            </Col>

                            {/* Students Section */}
                            <Col span={24}>
                                <motion.div
                                    initial="hidden"
                                    animate="visible"
                                    variants={cardVariants}
                                    custom={1}
                                >
                                    <Card
                                        title={
                                            <div>
                                                <Title level={5} style={{ margin: 0, marginBottom: 4 }}>
                                                    My Students
                                                </Title>
                                                <Text type="secondary" style={{ fontSize: 14, fontWeight: 'normal' }}>
                                                    List of children assigned to your account
                                                </Text>
                                            </div>
                                        }
                                        extra={
                                            <Button
                                                type="primary"
                                                icon={<PlusOutlined />}
                                                onClick={() => setAddStudentDialogOpen(true)}
                                                style={{
                                                    background: '#000',
                                                    borderColor: '#000',
                                                    transition: 'all 0.3s ease',
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.boxShadow = 'none';
                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                }}
                                            >
                                                Add Student
                                            </Button>
                                        }
                                        style={{
                                            borderRadius: 25,
                                            paddingTop: 16,
                                        }}
                                    >
                                        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                                            {studentsLoading ? (
                                                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                                                    <Spin />
                                                </div>
                                            ) : students.length === 0 ? (
                                                <Text type="secondary" style={{ display: 'block', textAlign: 'center', padding: '32px 0' }}>
                                                    No students found. Add your first student!
                                                </Text>
                                            ) : (
                                                students.map((student, index) => (
                                                    <motion.div
                                                        key={student.id}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.2 + index * 0.1 }}
                                                    >
                                                        <StudentCard
                                                            student={{
                                                                id: student.id,
                                                                name: student.fullName,
                                                                age: student.age,
                                                                avatar: student.avatar,
                                                            }}
                                                            getInitials={getInitialsFromName}
                                                            onClick={() => handleStudentClick(student)}
                                                        />
                                                    </motion.div>
                                                ))
                                            )}
                                        </Space>
                                    </Card>
                                </motion.div>
                            </Col>

                            {/* Classes Section */}
                            <Col span={24}>
                                <motion.div
                                    initial="hidden"
                                    animate="visible"
                                    variants={cardVariants}
                                    custom={2}
                                >
                                    <Card
                                        title={
                                            <div>
                                                <Title level={5} style={{ margin: 0, marginBottom: 4 }}>
                                                    My Classes
                                                </Title>
                                                <Text type="secondary" style={{ fontSize: 14, fontWeight: 'normal' }}>
                                                    View and manage your classes
                                                </Text>
                                            </div>
                                        }
                                        extra={
                                            <Space>
                                                <Button
                                                    type="primary"
                                                    icon={<PlusOutlined />}
                                                    onClick={() => setAddClassDialogOpen(true)}
                                                    style={{
                                                        background: '#000',
                                                        borderColor: '#000',
                                                        transition: 'all 0.3s ease',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.boxShadow = 'none';
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                    }}
                                                >
                                                    Create Class
                                                </Button>
                                                <Button
                                                    icon={<UserAddOutlined />}
                                                    onClick={() => setJoinClassDialogOpen(true)}
                                                    style={{
                                                        transition: 'all 0.3s ease',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.boxShadow = 'none';
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                    }}
                                                >
                                                    Join Class
                                                </Button>
                                            </Space>
                                        }
                                        style={{
                                            borderRadius: 25,
                                            paddingTop: 16,
                                        }}
                                    >
                                        <Tabs
                                            activeKey={classesTab}
                                            onChange={(key) => setClassesTab(key)}
                                            items={tabItems}
                                            style={{ marginBottom: 16 }}
                                        />

                                        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                                            {classesLoading ? (
                                                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                                                    <Spin />
                                                </div>
                                            ) : classes.length === 0 ? (
                                                <Text type="secondary" style={{ display: 'block', textAlign: 'center', padding: '32px 0' }}>
                                                    {classesTab === 'all'
                                                        ? 'No classes found. Create your first class!'
                                                        : 'You are not a treasurer of any classes yet.'}
                                                </Text>
                                            ) : (
                                                classes.map((classItem, index) => (
                                                    <motion.div
                                                        key={classItem.id}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.2 + index * 0.1 }}
                                                    >
                                                        <ClassCard
                                                            classItem={classItem}
                                                            onClick={() => handleClassClick(classItem)}
                                                        />
                                                    </motion.div>
                                                ))
                                            )}
                                        </Space>
                                    </Card>
                                </motion.div>
                            </Col>

                            {/* Transaction History Section */}
                            <Col span={24}>
                                <motion.div
                                    initial="hidden"
                                    animate="visible"
                                    variants={cardVariants}
                                    custom={2}
                                >
                                    <Card
                                        title={
                                            <div>
                                                <Title level={5} style={{ margin: 0, marginBottom: 4 }}>
                                                    Last transactions
                                                </Title>
                                                <Text type="secondary" style={{ fontSize: 14, fontWeight: 'normal' }}>
                                                    Your deposit and withdrawal history
                                                </Text>
                                            </div>
                                        }
                                        extra={
                                            <Button
                                                type="link"
                                                onClick={() => navigate('/transactions')}
                                            >
                                                View All
                                            </Button>
                                        }
                                        style={{
                                            borderRadius: 25,
                                            paddingTop: 16,
                                        }}
                                    >
                                        {transactionsLoading ? (
                                            <div style={{ textAlign: 'center', padding: '32px 0' }}>
                                                <Spin />
                                            </div>
                                        ) : transactionsError ? (
                                            <Text type="danger" style={{ display: 'block', textAlign: 'center', padding: '32px 0' }}>
                                                {transactionsError}
                                            </Text>
                                        ) : transactions.length === 0 ? (
                                            <Text type="secondary" style={{ display: 'block', textAlign: 'center', padding: '32px 0' }}>
                                                No transactions found.
                                            </Text>
                                        ) : (
                                            <List
                                                itemLayout="horizontal"
                                                dataSource={transactions}
                                                renderItem={(item) => (
                                                    <List.Item>
                                                        <List.Item.Meta
                                                            avatar={<Avatar src={item.student?.avatar || item.payer?.avatar} />}
                                                            title={`${item.student?.firstName || ''} ${item.student?.lastName || ''} - ${item.collection?.title}`}
                                                            description={
                                                                <>
                                                                    <Text>{item.note || ''}</Text>
                                                                    <br />
                                                                    <Text strong>{item.amount.toLocaleString('en-US', { style: 'currency', currency: 'PLN' })}</Text>
                                                                    <Text type="secondary"> | {new Date(item.createdAt).toLocaleDateString()}</Text>
                                                                </>
                                                            }
                                                        />
                                                    </List.Item>
                                                )}
                                            />
                                        )}
                                    </Card>
                                </motion.div>
                            </Col>
                        </Row>
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
                    School Money ©{new Date().getFullYear()}
                </Footer>
            </Layout>

            {/* Dialogs */}
            <AddStudentDialog
                open={addStudentDialogOpen}
                onClose={() => setAddStudentDialogOpen(false)}
                onStudentAdded={handleStudentAdded}
            />

            <StudentDetailsDialog
                student={selectedStudent}
                open={studentDetailsDialogOpen}
                onClose={() => setStudentDetailsDialogOpen(false)}
                getInitials={getInitialsFromName}
                onEdit={handleStudentEdit}
                onDelete={handleStudentDelete}
            />

            <AddClassDialog
                open={addClassDialogOpen}
                onClose={() => setAddClassDialogOpen(false)}
                onClassAdded={handleClassAdded}
            />

            <JoinClassDialog
                open={joinClassDialogOpen}
                onClose={() => setJoinClassDialogOpen(false)}
                onClassJoined={handleClassAdded}
                students={students}
            />

            <ClassDetailsDialog
                classItem={selectedClass}
                open={classDetailsDialogOpen}
                onClose={() => setClassDetailsDialogOpen(false)}
                onEdit={handleClassEdit}
                onDelete={handleClassDelete}
            />
        </Layout>
    );
}
