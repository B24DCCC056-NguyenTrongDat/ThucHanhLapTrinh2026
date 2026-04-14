import { useState } from "react";
import {
  Table,
  Button,
  Input,
  Select,
  Modal,
  Form,
  InputNumber,
  message,
  Tag,
  Space,
  Avatar,
  Card,
} from "antd";

const { Option } = Select;

const teachers = [
  "Nguyễn Văn A",
  "Trần Thị B",
  "Lê Văn C",
  "Phạm Thị D",
  "Hoàng Văn E",
];

const statusMap: any = {
  OPEN: { text: "Đang mở", color: "green" },
  CLOSED: { text: "Đã kết thúc", color: "red" },
  PAUSED: { text: "Tạm dừng", color: "orange" },
};

export default function IndexPage() {
  const [data, setData] = useState<any[]>([
    {
      id: "1",
      name: "ReactJS",
      teacher: "Nguyễn Văn A",
      students: 25,
      status: "OPEN",
    },
    {
      id: "2",
      name: "NodeJS",
      teacher: "Trần Thị B",
      students: 15,
      status: "PAUSED",
    },
    {
      id: "3",
      name: "Java Spring",
      teacher: "Lê Văn C",
      students: 30,
      status: "CLOSED",
    },
    {
      id: "4",
      name: "UI/UX Design",
      teacher: "Phạm Thị D",
      students: 12,
      status: "OPEN",
    },
    {
      id: "5",
      name: "Python AI",
      teacher: "Hoàng Văn E",
      students: 40,
      status: "OPEN",
    },
  ]);

  const [search, setSearch] = useState("");
  const [filterTeacher, setFilterTeacher] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const filteredData = data
    .filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase())
    )
    .filter((item) =>
      filterTeacher ? item.teacher === filterTeacher : true
    )
    .filter((item) =>
      filterStatus ? item.status === filterStatus : true
    );

  const handleSubmit = (values: any) => {
    const isDuplicate = data.some(
      (item) =>
        item.name === values.name && item.id !== editing?.id
    );

    if (isDuplicate) {
      message.error("Tên khóa học bị trùng!");
      return;
    }

    if (editing) {
      setData(
        data.map((item) =>
          item.id === editing.id ? { ...item, ...values } : item
        )
      );
      message.success("Cập nhật thành công");
    } else {
      setData([
        ...data,
        { ...values, id: Date.now().toString() },
      ]);
      message.success("Thêm thành công");
    }

    setOpen(false);
    form.resetFields();
    setEditing(null);
  };

  const handleDelete = (record: any) => {
    if (record.students > 0) {
      message.error("Không thể xóa khóa học đã có học viên!");
      return;
    }

    Modal.confirm({
      title: "Xác nhận xóa?",
      onOk: () => {
        setData(data.filter((item) => item.id !== record.id));
        message.success("Đã xóa");
      },
    });
  };

  const columns = [
    { title: "ID", dataIndex: "id" },
    {
      title: "Tên khóa học",
      dataIndex: "name",
      render: (text: string) => <b>{text}</b>,
    },
    {
      title: "Giảng viên",
      dataIndex: "teacher",
      render: (text: string) => (
        <Space>
          <Avatar>{text.charAt(0)}</Avatar>
          {text}
        </Space>
      ),
    },
    {
      title: "Số học viên",
      dataIndex: "students",
      sorter: (a: any, b: any) => a.students - b.students,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (val: string) => (
        <Tag color={statusMap[val].color}>
          {statusMap[val].text}
        </Tag>
      ),
    },
    {
      title: "Hành động",
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="primary"
            onClick={() => {
              setEditing(record);
              setOpen(true);
              form.setFieldsValue(record);
            }}
          >
            Sửa
          </Button>
          <Button danger onClick={() => handleDelete(record)}>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Card title="🎓 QUẢN LÝ KHÓA HỌC ONLINE">
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          placeholder="Tìm kiếm"
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 200 }}
        />

        <Select
          placeholder="Giảng viên"
          onChange={setFilterTeacher}
          allowClear
          style={{ width: 160 }}
        >
          {teachers.map((t) => (
            <Option key={t}>{t}</Option>
          ))}
        </Select>

        <Select
          placeholder="Trạng thái"
          onChange={setFilterStatus}
          allowClear
          style={{ width: 160 }}
        >
          <Option value="OPEN">Đang mở</Option>
          <Option value="CLOSED">Đã kết thúc</Option>
          <Option value="PAUSED">Tạm dừng</Option>
        </Select>

        <Button
          onClick={() => {
            setSearch("");
            setFilterTeacher("");
            setFilterStatus("");
          }}
        >
          Reset
        </Button>

        <Button
          type="primary"
          onClick={() => {
            setOpen(true);
            setEditing(null);
          }}
        >
          + Thêm khóa học
        </Button>
      </Space>

      <Table
        dataSource={filteredData}
        columns={columns}
        rowKey="id"
      />

      <Modal
        visible={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        title={editing ? "Sửa khóa học" : "Thêm khóa học"}
      >
        <Form form={form} onFinish={handleSubmit} layout="vertical">
          <Form.Item
            name="name"
            label="Tên khóa học"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="teacher"
            label="Giảng viên"
            rules={[{ required: true }]}
          >
            <Select>
              {teachers.map((t) => (
                <Option key={t}>{t}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="students"
            label="Số học viên"
            rules={[{ required: true }]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
            <Select>
              <Option value="OPEN">Đang mở</Option>
              <Option value="CLOSED">Đã kết thúc</Option>
              <Option value="PAUSED">Tạm dừng</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}