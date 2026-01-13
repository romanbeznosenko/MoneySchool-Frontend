import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Layout,
    Card,
    Typography,
    Button,
    Table,
    Tag,
    Space,
    Input,
    Select,
    DatePicker,
    Avatar,
    Empty,
} from 'antd';
import {
    LogoutOutlined,
    SearchOutlined,
    FilterOutlined,
    ClearOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import DashboardSider from './SideMenu';
import { useUser } from '../hooks/useUser';
import { financeService } from '../services/financeService';
import { studentService } from '../services/studentService';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

export default function TransactionsPage({ onLogout }) {
    const navigate = useNavigate();
    const { user } = useUser();
    const [selectedMenu, setSelectedMenu] = useState('transactions');

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filters
    const [searchText, setSearchText] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [dateRange, setDateRange] = useState(null);
    const [students, setStudents] = useState([]);

    // Pagination
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
    });

    useEffect(() => {
        fetchStudents();
    }, []);

    useEffect(() => {
        fetchTransactions();
    }, [pagination.current, pagination.pageSize, selectedStudent, dateRange]);

    const fetchStudents = async () => {
        try {
            const response = await studentService.getUserStudents(1, 100);
            setStudents(response.students || []);
        } catch (err) {
            console.error('Failed to fetch students:', err);
        }
    };

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await financeService.getMyContributions({
                page: pagination.current - 1,
                limit: pagination.pageSize,
            });

            setTransactions(data);
            setPagination(prev => ({
                ...prev,
                total: data.length, // This would ideally come from API
            }));
        } catch (err) {
            console.error('Failed to fetch transactions:', err);
            setError(err.message || 'Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    const handleClearFilters = () => {
        setSearchText('');
        setSelectedStudent(null);
        setDateRange(null);
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handleTableChange = (newPagination) => {
        setPagination(prev => ({
            ...prev,
            current: newPagination.current,
            pageSize: newPagination.pageSize,
        }));
    };

    // Filter transactions based on search and filters
    const filteredTransactions = transactions.filter(transaction => {
        // Search filter
        if (searchText) {
            const searchLower = searchText.toLowerCase();
            const matchesSearch =
                transaction.collection?.title?.toLowerCase().includes(searchLower) ||
                transaction.student?.firstName?.toLowerCase().includes(searchLower) ||
                transaction.student?.lastName?.toLowerCase().includes(searchLower) ||
                transaction.note?.toLowerCase().includes(searchLower);
            if (!matchesSearch) return false;
        }

        // Student filter
        if (selectedStudent && transaction.student?.id !== selectedStudent) {
            return false;
        }

        // Date range filter
        if (dateRange && dateRange.length === 2) {
            const transactionDate = dayjs(transaction.createdAt);
            if (!transactionDate.isBetween(dateRange[0], dateRange[1], 'day', '[]')) {
                return false;
            }
        }

        return true;
    });

    const columns = [
        {
            title: 'Date',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date) => dayjs(date).format('MMM DD, YYYY HH:mm'),
            sorter: (a, b) => dayjs(a.createdAt).unix() - dayjs(b.createdAt).unix(),
            width: 150,
        },
        {
            title: 'Student',
            key: 'student',
            render: (_, record) => (
                <Space>
                    <Avatar
                        src={record.student?.avatar}
                        style={{ backgroundColor: '#87d068' }}
                    >
                        {record.student?.firstName?.[0]}{record.student?.lastName?.[0]}
                    </Avatar>
                    <Text>{record.student?.firstName} {record.student?.lastName}</Text>
                </Space>
            ),
            width: 200,
        },
        {
            title: 'Collection',
            dataIndex: ['collection', 'title'],
            key: 'collection',
            render: (title, record) => (
                <Button
                    type="link"
                    onClick={() => navigate(`/collections/${record.collection?.id}`)}
                    style={{ padding: 0 }}
                >
                    {title}
                </Button>
            ),
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            render: (amount) => (
                <Text strong style={{ color: '#52c41a' }}>
                    {amount?.toLocaleString('pl-PL', {
                        style: 'currency',
                        currency: 'PLN',
                    })}
                </Text>
            ),
            sorter: (a, b) => a.amount - b.amount,
            width: 120,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const color = status === 'COMPLETED' ? 'success' :
                             status === 'PENDING' ? 'processing' : 'default';
                return <Tag color={color}>{status}</Tag>;
            },
            width: 100,
        },
        {
            title: 'Note',
            dataIndex: 'note',
            key: 'note',
            render: (note) => note ? (
                <Text type="secondary" ellipsis={{ tooltip: note }}>
                    {note}
                </Text>
            ) : (
                <Text type="secondary" italic>No note</Text>
            ),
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
                        Transaction History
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
                    <div style={{ width: '90%', maxWidth: 1400 }}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            {/* Filters Card */}
                            <Card
                                style={{ borderRadius: 25, marginBottom: 24 }}
                                title={
                                    <Space>
                                        <FilterOutlined />
                                        <Text strong>Filters</Text>
                                    </Space>
                                }
                            >
                                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                                        <Input
                                            placeholder="Search by collection, student, or note..."
                                            prefix={<SearchOutlined />}
                                            value={searchText}
                                            onChange={(e) => setSearchText(e.target.value)}
                                            style={{ flex: 1, minWidth: 250 }}
                                            size="large"
                                        />
                                        <Select
                                            placeholder="Filter by student"
                                            value={selectedStudent}
                                            onChange={setSelectedStudent}
                                            style={{ width: 250 }}
                                            size="large"
                                            allowClear
                                            showSearch
                                            filterOption={(input, option) =>
                                                option.label.toLowerCase().includes(input.toLowerCase())
                                            }
                                            options={students.map(s => ({
                                                value: s.id,
                                                label: `${s.firstName} ${s.lastName}`,
                                            }))}
                                        />
                                        <RangePicker
                                            value={dateRange}
                                            onChange={setDateRange}
                                            style={{ width: 300 }}
                                            size="large"
                                            format="YYYY-MM-DD"
                                        />
                                        <Button
                                            icon={<ClearOutlined />}
                                            onClick={handleClearFilters}
                                            size="large"
                                        >
                                            Clear
                                        </Button>
                                    </div>
                                    <div>
                                        <Text type="secondary">
                                            Showing {filteredTransactions.length} of {transactions.length} transactions
                                        </Text>
                                    </div>
                                </Space>
                            </Card>

                            {/* Transactions Table */}
                            <Card
                                style={{ borderRadius: 25 }}
                                title={
                                    <Space>
                                        <Text strong>All Transactions</Text>
                                        <Tag>{filteredTransactions.length}</Tag>
                                    </Space>
                                }
                            >
                                {error ? (
                                    <Empty description={error} />
                                ) : (
                                    <Table
                                        columns={columns}
                                        dataSource={filteredTransactions}
                                        loading={loading}
                                        rowKey="id"
                                        pagination={{
                                            ...pagination,
                                            showSizeChanger: true,
                                            showTotal: (total) => `Total ${total} transactions`,
                                        }}
                                        onChange={handleTableChange}
                                        locale={{
                                            emptyText: <Empty description="No transactions found" />,
                                        }}
                                    />
                                )}
                            </Card>
                        </motion.div>
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
                    School Money ©{new Date().getFullYear()}
                </Footer>
            </Layout>
        </Layout>
    );
}
