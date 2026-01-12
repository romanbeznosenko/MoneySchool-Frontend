import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Layout,
    Card,
    Typography,
    Button,
    Tabs,
    Empty,
    Spin,
} from 'antd';
import {
    PlusOutlined,
    LogoutOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import CollectionCard from './collection/CollectionCard';
import AddCollectionDialog from './collection/AddCollectionDialog';
import DashboardSider from './SideMenu';
import { useUser } from '../hooks/useUser';
import { useCollections } from '../hooks/useCollections';

const { Header, Content } = Layout;
const { Title } = Typography;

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

export default function CollectionsPage({ onLogout }) {
    const navigate = useNavigate();
    const [selectedMenu, setSelectedMenu] = useState('collections');
    const [collectionsTab, setCollectionsTab] = useState('all');
    const [addCollectionDialogOpen, setAddCollectionDialogOpen] = useState(false);

    const { user, loading: userLoading } = useUser();

    const {
        collections,
        loading: collectionsLoading,
        handleCollectionClick,
        handleCollectionAdded,
        activeCollectionsCount,
        goalReachedCount,
    } = useCollections(user, collectionsTab === 'treasurer');

    const handleCollectionCardClick = (collection) => {
        handleCollectionClick(collection);
        navigate(`/collections/${collection.id}`);
    };

    const handleAddCollectionClick = () => {
        setAddCollectionDialogOpen(true);
    };

    const filteredCollections = collections.filter((collection) => {
        if (collectionsTab === 'all') return true;
        if (collectionsTab === 'treasurer') return true;
        if (collectionsTab === 'active') return collection.status === 'ACTIVE';
        if (collectionsTab === 'completed') return collection.status === 'GOAL_REACHED';
        return true;
    });

    if (userLoading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <Spin size="large" />
            </div>
        );
    }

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
                    <Title level={4} style={{ margin: 0, fontWeight: 600 }}>
                        Collections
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
                                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                                <Title level={4} style={{ margin: 0 }}>
                                    Collections
                                </Title>
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={handleAddCollectionClick}
                                    style={{ backgroundColor: 'black' }}
                                >
                                    Create Collection
                                </Button>
                            </div>

                            <Tabs
                                activeKey={collectionsTab}
                                onChange={setCollectionsTab}
                                items={[
                                    {
                                        key: 'all',
                                        label: 'All Collections',
                                    },
                                    {
                                        key: 'active',
                                        label: `Active (${activeCollectionsCount})`,
                                    },
                                    {
                                        key: 'completed',
                                        label: `Completed (${goalReachedCount})`,
                                    },
                                    {
                                        key: 'treasurer',
                                        label: 'My Collections (Treasurer)',
                                    },
                                ]}
                            />

                            {collectionsLoading ? (
                                <div style={{ textAlign: 'center', padding: 48 }}>
                                    <Spin size="large" />
                                </div>
                            ) : filteredCollections.length === 0 ? (
                                <Empty
                                    description={
                                        collectionsTab === 'treasurer'
                                            ? 'No collections found. Create one for your class!'
                                            : 'No collections found'
                                    }
                                    style={{ marginTop: 48 }}
                                />
                            ) : (
                                <div
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                                        gap: 16,
                                        marginTop: 16,
                                    }}
                                >
                                    {filteredCollections.map((collection, index) => (
                                        <motion.div
                                            key={collection.id}
                                            custom={index}
                                            initial="hidden"
                                            animate="visible"
                                            variants={cardVariants}
                                        >
                                            <CollectionCard
                                                collection={collection}
                                                onClick={() => handleCollectionCardClick(collection)}
                                            />
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </Card>
                        </motion.div>
                    </div>
                </Content>
            </Layout>

            <AddCollectionDialog
                open={addCollectionDialogOpen}
                onClose={() => setAddCollectionDialogOpen(false)}
                onCollectionAdded={(newCollection) => {
                    handleCollectionAdded(newCollection);
                    setAddCollectionDialogOpen(false);
                }}
            />
        </Layout>
    );
}
