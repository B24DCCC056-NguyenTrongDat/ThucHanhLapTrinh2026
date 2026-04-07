import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker } from 'antd';

interface Bang {
  id: number;
  soVaoSo: number;
  soHieu: string;
  msv: string;
  hoTen: string;
  ngaySinh: string;
}

const TH04: React.FC = () => {
  const [data, setData] = useState<Bang[]>([]);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const handleAdd = () => {
    form.validateFields().then(values => {
      const newItem: Bang = {
        id: Date.now(),
        soVaoSo: data.length + 1,
        soHieu: values.soHieu,
        msv: values.msv,
        hoTen: values.hoTen,
        ngaySinh: values.ngaySinh.format('YYYY-MM-DD'),
      };

      setData([...data, newItem]);
      setOpen(false);
      form.resetFields();
    });
  };

  const columns = [
    { title: 'Số vào sổ', dataIndex: 'soVaoSo' },
    { title: 'Số hiệu', dataIndex: 'soHieu' },
    { title: 'MSV', dataIndex: 'msv' },
    { title: 'Họ tên', dataIndex: 'hoTen' },
    { title: 'Ngày sinh', dataIndex: 'ngaySinh' },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>Quản lý văn bằng (TH04)</h2>

      <Button type="primary" onClick={() => setOpen(true)}>
        Thêm văn bằng
      </Button>

      <Table
        style={{ marginTop: 20 }}
        columns={columns}
        dataSource={data}
        rowKey="id"
      />

      <Modal
        title="Thêm văn bằng"
        visible={open} // ✅ FIX lỗi ở đây
        onCancel={() => setOpen(false)}
        onOk={handleAdd}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="soHieu" label="Số hiệu" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="msv" label="Mã sinh viên" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="hoTen" label="Họ tên" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="ngaySinh" label="Ngày sinh" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TH04;
