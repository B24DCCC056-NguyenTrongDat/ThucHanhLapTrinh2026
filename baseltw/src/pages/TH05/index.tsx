import { useState } from "react";
import { Button, Table, Modal, Form, Input } from "antd";

interface Item {
  id: number;
  name: string;
  age: number;
}

export default () => {
  const [data, setData] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);

  const [form] = Form.useForm();

  /* ADD / EDIT */
  const handleSubmit = (values: any) => {
    if (editing) {
      const newData = data.map((item) =>
        item.id === editing.id ? { ...item, ...values } : item
      );
      setData(newData);
    } else {
      setData([...data, { id: Date.now(), ...values }]);
    }

    setOpen(false);
    setEditing(null);
    form.resetFields();
  };

  /* DELETE */
  const handleDelete = (id: number) => {
    setData(data.filter((item) => item.id !== id));
  };

  /* EDIT */
  const handleEdit = (record: Item) => {
    setEditing(record);
    setOpen(true);
    form.setFieldsValue(record);
  };

  const columns = [
    { title: "Tên", dataIndex: "name" },
    { title: "Tuổi", dataIndex: "age" },
    {
      title: "Hành động",
      render: (_: any, record: Item) => (
        <>
          <Button onClick={() => handleEdit(record)} style={{ marginRight: 8 }}>
            Sửa
          </Button>
          <Button danger onClick={() => handleDelete(record.id)}>
            Xóa
          </Button>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>📋 Quản lý người dùng (TH05)</h2>

      <Button
        type="primary"
        onClick={() => {
          setOpen(true);
          setEditing(null);
          form.resetFields();
        }}
        style={{ marginBottom: 20 }}
      >
        Thêm mới
      </Button>

      <Table dataSource={data} columns={columns} rowKey="id" />

      {/* MODAL */}
      <Modal
        title={editing ? "Sửa" : "Thêm"}
        visible={open}   // ✅ FIX ở đây
        onOk={() => form.submit()}
        onCancel={() => {
          setOpen(false);
          setEditing(null);
        }}
      >
        <Form form={form} onFinish={handleSubmit}>
          <Form.Item name="name" label="Tên" required>
            <Input />
          </Form.Item>

          <Form.Item name="age" label="Tuổi" required>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};