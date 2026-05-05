import { useEffect, useState } from 'react';
import {
  Layout,
  Menu,
  Card,
  Row,
  Col,
  Table,
  Input,
  Select,
  Button,
  Modal,
  Form,
  DatePicker,
  Tag,
  Space,
} from 'antd';
import dayjs from 'dayjs';

const { Header, Content } = Layout;
const { Option } = Select;

type Task = {
  id: number;
  name: string;
  description: string;
  deadline: string;
  priority: 'Cao' | 'Trung bình' | 'Thấp';
  status: 'todo' | 'doing' | 'done';
  tag: string;
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [page, setPage] = useState('dashboard');
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm();
  const [editing, setEditing] = useState<Task | null>(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const data = localStorage.getItem('tasks');
    if (data) setTasks(JSON.parse(data));
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleOk = () => {
    form.validateFields().then(values => {
      const newTask: Task = {
        id: editing ? editing.id : Date.now(),
        ...values,
        deadline: values.deadline.format('YYYY-MM-DD'),
        status: editing ? editing.status : 'todo',
      };

      if (editing) {
        setTasks(tasks.map(t => (t.id === editing.id ? newTask : t)));
      } else {
        setTasks([...tasks, newTask]);
      }

      setVisible(false);
      form.resetFields();
      setEditing(null);
    });
  };

  const handleDelete = (id: number) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const changeStatus = (task: Task, status: Task['status']) => {
    setTasks(tasks.map(t => (t.id === task.id ? { ...t, status } : t)));
  };

  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const overdue = tasks.filter(
    t => dayjs(t.deadline).isBefore(dayjs()) && t.status !== 'done'
  ).length;

  const columns = [
    { title: 'Tên', dataIndex: 'name' },
    {
      title: 'Deadline',
      dataIndex: 'deadline',
      sorter: (a: Task, b: Task) =>
        dayjs(a.deadline).unix() - dayjs(b.deadline).unix(),
    },
    {
      title: 'Ưu tiên',
      dataIndex: 'priority',
      render: (p: Task['priority']) => {
        const color =
          p === 'Cao' ? 'red' : p === 'Trung bình' ? 'orange' : 'green';
        return <Tag color={color}>{p}</Tag>;
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (s: string) => (
        <Tag color={s === 'done' ? 'green' : s === 'doing' ? 'blue' : 'default'}>
          {s === 'todo' && 'Cần làm'}
          {s === 'doing' && 'Đang làm'}
          {s === 'done' && 'Hoàn thành'}
        </Tag>
      ),
    },
    {
      title: 'Hành động',
      render: (_: any, record: Task) => (
        <Space>
          <Button size="small" onClick={() => {
            setEditing(record);
            form.setFieldsValue({
              ...record,
              deadline: dayjs(record.deadline),
            });
            setVisible(true);
          }}>Sửa</Button>

          <Button size="small" danger onClick={() => handleDelete(record.id)}>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const filteredTasks = tasks.filter(
    t =>
      t.name.toLowerCase().includes(search.toLowerCase()) &&
      (filterStatus ? t.status === filterStatus : true)
  );

  return (
    <Layout style={{ minHeight: '100vh', background: '#f4f6f8' }}>
      <Header style={{ background: '#001529' }}>
        <Menu
          theme="dark"
          mode="horizontal"
          onClick={e => setPage(e.key)}
          items={[
            { key: 'dashboard', label: 'Dashboard' },
            { key: 'kanban', label: 'Kanban' },
            { key: 'list', label: 'Danh sách' },
          ]}
        />
      </Header>

      <Content style={{ padding: 24 }}>
        {/* DASHBOARD */}
        {page === 'dashboard' && (
          <Row gutter={16}>
            <Col span={8}>
              <Card style={{ borderRadius: 12 }}>
                <h3>Tổng task</h3>
                <h1>{total}</h1>
              </Card>
            </Col>
            <Col span={8}>
              <Card style={{ borderRadius: 12 }}>
                <h3>Hoàn thành</h3>
                <h1 style={{ color: 'green' }}>{done}</h1>
              </Card>
            </Col>
            <Col span={8}>
              <Card style={{ borderRadius: 12 }}>
                <h3>Quá hạn</h3>
                <h1 style={{ color: 'red' }}>{overdue}</h1>
              </Card>
            </Col>
          </Row>
        )}

        {/* KANBAN */}
        {page === 'kanban' && (
          <Row gutter={16}>
            {[
              { key: 'todo', title: 'Cần làm', color: '#fff1f0' },
              { key: 'doing', title: 'Đang làm', color: '#e6f7ff' },
              { key: 'done', title: 'Hoàn thành', color: '#f6ffed' },
            ].map(col => (
              <Col span={8} key={col.key}>
                <Card
                  title={col.title}
                  style={{
                    background: col.color,
                    borderRadius: 12,
                    minHeight: 400,
                  }}
                >
                  {tasks
                    .filter(t => t.status === col.key)
                    .map(task => (
                      <Card
                        key={task.id}
                        size="small"
                        style={{
                          marginBottom: 10,
                          borderRadius: 10,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        }}
                      >
                        <b>{task.name}</b>
                        <p style={{ fontSize: 12 }}>{task.description}</p>
                        <Tag>{task.priority}</Tag>
                      </Card>
                    ))}
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {/* LIST */}
        {page === 'list' && (
          <>
            <Space style={{ marginBottom: 16 }}>
              <Input
                placeholder=" Tìm kiếm..."
                onChange={e => setSearch(e.target.value)}
              />

              <Select
                placeholder="Lọc trạng thái"
                onChange={setFilterStatus}
                allowClear
                style={{ width: 180 }}
              >
                <Option value="todo">Cần làm</Option>
                <Option value="doing">Đang làm</Option>
                <Option value="done">Hoàn thành</Option>
              </Select>

              <Button type="primary" onClick={() => setVisible(true)}>
                + Thêm task
              </Button>
            </Space>

            <Card style={{ borderRadius: 12 }}>
              <Table
                columns={columns}
                dataSource={filteredTasks}
                rowKey="id"
              />
            </Card>
          </>
        )}

        {/* MODAL */}
        <Modal
          title={editing ? '✏️ Sửa task' : '➕ Thêm task'}
          visible={visible}
          onOk={handleOk}
          onCancel={() => setVisible(false)}
        >
          <Form form={form} layout="vertical">
            <Form.Item name="name" label="Tên task" rules={[{ required: true }]}>
              <Input />
            </Form.Item>

            <Form.Item name="description" label="Mô tả">
              <Input />
            </Form.Item>

            <Form.Item name="deadline" label="Deadline" rules={[{ required: true }]}>
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="priority" label="Ưu tiên">
              <Select>
                <Option value="Cao">Cao</Option>
                <Option value="Trung bình">Trung bình</Option>
                <Option value="Thấp">Thấp</Option>
              </Select>
            </Form.Item>

            <Form.Item name="tag" label="Tag">
              <Input />
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
}