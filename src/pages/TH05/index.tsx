import React, { useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  Space,
  Card,
  Statistic,
  Row,
  Col,
  message,
} from "antd";

const { Option } = Select;

export default function IndexPage() {
  // ================== STATE ==================
  const [clubs, setClubs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  const [openClubModal, setOpenClubModal] = useState(false);
  const [openRejectModal, setOpenRejectModal] = useState(false);

  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [rejectReason, setRejectReason] = useState("");

  const [form] = Form.useForm();

  // ================== CLUB ==================
  const handleAddClub = () => {
    form.validateFields().then((values) => {
      setClubs([...clubs, { id: Date.now(), ...values }]);
      setOpenClubModal(false);
      form.resetFields();
      message.success("Thêm CLB thành công");
    });
  };

  const clubColumns = [
    {
      title: "Tên CLB",
      dataIndex: "name",
    },
    {
      title: "Chủ nhiệm",
      dataIndex: "leader",
    },
    {
      title: "Trạng thái",
      dataIndex: "active",
      render: (val: boolean) =>
        val ? <Tag color="green">Hoạt động</Tag> : <Tag color="red">Dừng</Tag>,
    },
    {
      title: "Action",
      render: (_: any, record: any) => (
        <Button
          danger
          onClick={() =>
            setClubs(clubs.filter((c) => c.id !== record.id))
          }
        >
          Xóa
        </Button>
      ),
    },
  ];

  // ================== APPLICATION ==================
  const handleApprove = (record: any) => {
    updateStatus(record.id, "Approved", "");
  };

  const updateStatus = (id: number, status: string, note: string) => {
    const newApps = applications.map((app) => {
      if (app.id === id) {
        return { ...app, status };
      }
      return app;
    });

    setApplications(newApps);

    setHistory([
      ...history,
      {
        id: Date.now(),
        action: status,
        time: new Date().toLocaleString(),
        note,
      },
    ]);
  };

  const handleRejectMultiple = () => {
    selectedRows.forEach((row) => {
      updateStatus(row.id, "Rejected", rejectReason);
    });
    setOpenRejectModal(false);
    setRejectReason("");
    message.success("Đã từ chối");
  };

  const appColumns = [
    {
      title: "Họ tên",
      dataIndex: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "CLB",
      dataIndex: "club",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (val: string) => {
        if (val === "Approved") return <Tag color="green">Approved</Tag>;
        if (val === "Rejected") return <Tag color="red">Rejected</Tag>;
        return <Tag color="orange">Pending</Tag>;
      },
    },
    {
      title: "Action",
      render: (_: any, record: any) => (
        <Space>
          <Button onClick={() => handleApprove(record)}>Duyệt</Button>
        </Space>
      ),
    },
  ];

  // ================== STAT ==================
  const totalPending = applications.filter((a) => a.status === "Pending").length;
  const totalApproved = applications.filter((a) => a.status === "Approved").length;
  const totalRejected = applications.filter((a) => a.status === "Rejected").length;

  return (
    <div style={{ padding: 20 }}>
      <h1>HỆ THỐNG QUẢN LÝ CLB</h1>

      {/* STAT */}
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic title="CLB" value={clubs.length} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Pending" value={totalPending} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Approved" value={totalApproved} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Rejected" value={totalRejected} />
          </Card>
        </Col>
      </Row>

      {/* CLUB */}
      <Card
        title="Danh sách CLB"
        extra={<Button onClick={() => setOpenClubModal(true)}>Thêm CLB</Button>}
        style={{ marginTop: 20 }}
      >
        <Table dataSource={clubs} columns={clubColumns} rowKey="id" />
      </Card>

      {/* APPLICATION */}
      <Card title="Đơn đăng ký" style={{ marginTop: 20 }}>
        <Button
          danger
          onClick={() => setOpenRejectModal(true)}
          disabled={selectedRows.length === 0}
        >
          Từ chối {selectedRows.length} đơn
        </Button>

        <Table
          rowSelection={{
            onChange: (_, rows) => setSelectedRows(rows),
          }}
          dataSource={applications}
          columns={appColumns}
          rowKey="id"
        />
      </Card>

      {/* HISTORY */}
      <Card title="Lịch sử" style={{ marginTop: 20 }}>
        <Table
          dataSource={history}
          columns={[
            { title: "Hành động", dataIndex: "action" },
            { title: "Thời gian", dataIndex: "time" },
            { title: "Ghi chú", dataIndex: "note" },
          ]}
          rowKey="id"
        />
      </Card>

      {/* MODAL CLUB */}
      <Modal
        title="Thêm CLB"
        open={openClubModal}
        onOk={handleAddClub}
        onCancel={() => setOpenClubModal(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Tên CLB" rules={[{ required: true }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="leader" label="Chủ nhiệm">
            <Input />
          </Form.Item>
          <Form.Item name="active" label="Trạng thái">
            <Select>
              <Option value={true}>Hoạt động</Option>
              <Option value={false}>Dừng</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* MODAL REJECT */}
      <Modal
        title="Nhập lý do từ chối"
        open={openRejectModal}
        onOk={handleRejectMultiple}
        onCancel={() => setOpenRejectModal(false)}
      >
        <Input.TextArea
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Modal>
    </div>
  );
}
