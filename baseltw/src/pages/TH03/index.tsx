import { useState } from "react";
import {
  Card,
  Button,
  Input,
  List,
  Select,
  DatePicker,
  message,
  Tag,
  Row,
  Col,
  Statistic,
} from "antd";
import dayjs from "dayjs";

const { Option } = Select;

export default function TH03() {
  const [staffs, setStaffs] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);

  const [name, setName] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [price, setPrice] = useState(0);

  const [selectedStaff, setSelectedStaff] = useState<number>();
  const [selectedService, setSelectedService] = useState<number>();
  const [date, setDate] = useState<any>();

  // 👉 Thêm nhân viên
  const addStaff = () => {
    setStaffs([...staffs, { id: Date.now(), name }]);
    setName("");
  };

  // 👉 Thêm dịch vụ
  const addService = () => {
    setServices([
      ...services,
      { id: Date.now(), name: serviceName, price },
    ]);
    setServiceName("");
    setPrice(0);
  };

  // 👉 Đặt lịch
  const book = () => {
    if (!selectedStaff || !selectedService || !date) {
      message.error("Thiếu dữ liệu");
      return;
    }

    // ❌ check trùng lịch
    const exists = appointments.find(
      (a) =>
        a.staffId === selectedStaff &&
        dayjs(a.date).format("YYYY-MM-DD HH:mm") ===
          dayjs(date).format("YYYY-MM-DD HH:mm")
    );

    if (exists) {
      message.error("Trùng lịch!");
      return;
    }

    setAppointments([
      ...appointments,
      {
        id: Date.now(),
        staffId: selectedStaff,
        serviceId: selectedService,
        date,
        status: "Chờ",
      },
    ]);
  };

  // 👉 đổi trạng thái
  const updateStatus = (id: number, status: string) => {
    setAppointments(
      appointments.map((a) =>
        a.id === id ? { ...a, status } : a
      )
    );
  };

  // 👉 thống kê
  const total = appointments.length;
  const revenue = appointments.reduce((sum, a) => {
    const service = services.find((s) => s.id === a.serviceId);
    return sum + (service?.price || 0);
  }, 0);

  return (
    <div style={{ padding: 20 }}>
      <h1>📅 Quản lý đặt lịch</h1>

      {/* STAFF */}
      <Card title="Nhân viên">
        <Input
          placeholder="Tên nhân viên"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button onClick={addStaff} type="primary">
          Thêm
        </Button>

        <List
          dataSource={staffs}
          renderItem={(item) => <List.Item>{item.name}</List.Item>}
        />
      </Card>

      {/* SERVICE */}
      <Card title="Dịch vụ" style={{ marginTop: 20 }}>
        <Input
          placeholder="Tên dịch vụ"
          value={serviceName}
          onChange={(e) => setServiceName(e.target.value)}
        />
        <Input
          placeholder="Giá"
          type="number"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
        />
        <Button onClick={addService} type="primary">
          Thêm
        </Button>

        <List
          dataSource={services}
          renderItem={(item) => (
            <List.Item>
              {item.name} - {item.price}$
            </List.Item>
          )}
        />
      </Card>

      {/* BOOKING */}
      <Card title="Đặt lịch" style={{ marginTop: 20 }}>
        <Select
          placeholder="Chọn nhân viên"
          style={{ width: 200 }}
          onChange={setSelectedStaff}
        >
          {staffs.map((s) => (
            <Option key={s.id} value={s.id}>
              {s.name}
            </Option>
          ))}
        </Select>

        <Select
          placeholder="Chọn dịch vụ"
          style={{ width: 200 }}
          onChange={setSelectedService}
        >
          {services.map((s) => (
            <Option key={s.id} value={s.id}>
              {s.name}
            </Option>
          ))}
        </Select>

        <DatePicker
          showTime
          onChange={(d) => setDate(d)}
        />

        <Button type="primary" onClick={book}>
          Đặt lịch
        </Button>
      </Card>

      {/* LIST */}
      <Card title="Danh sách lịch" style={{ marginTop: 20 }}>
        <List
          dataSource={appointments}
          renderItem={(item) => {
            const staff = staffs.find((s) => s.id === item.staffId);
            const service = services.find(
              (s) => s.id === item.serviceId
            );

            return (
              <List.Item
                actions={[
                  <Button onClick={() => updateStatus(item.id, "Xác nhận")}>
                    Xác nhận
                  </Button>,
                  <Button onClick={() => updateStatus(item.id, "Hoàn thành")}>
                    Hoàn thành
                  </Button>,
                  <Button danger onClick={() => updateStatus(item.id, "Hủy")}>
                    Hủy
                  </Button>,
                ]}
              >
                {staff?.name} - {service?.name} -{" "}
                {dayjs(item.date).format("DD/MM HH:mm")} -{" "}
                <Tag>{item.status}</Tag>
              </List.Item>
            );
          }}
        />
      </Card>

      {/* STATS */}
      <Card title="Thống kê" style={{ marginTop: 20 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Statistic title="Tổng lịch" value={total} />
          </Col>
          <Col span={12}>
            <Statistic title="Doanh thu" value={revenue} />
          </Col>
        </Row>
      </Card>
    </div>
  );
}