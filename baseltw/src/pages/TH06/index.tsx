import React, { useState } from "react";
import {
  Card,
  Row,
  Col,
  Button,
  Modal,
  Input,
  Select,
  Tabs,
  List,
  Form,
  InputNumber,
} from "antd";

const { Option } = Select;

const data = [
  {
    id: 1,
    name: "Đà Nẵng",
    type: "biển",
    price: 300,
    rating: 4.5,
    image: "https://via.placeholder.com/300",
  },
  {
    id: 2,
    name: "Sapa",
    type: "núi",
    price: 200,
    rating: 4.7,
    image: "https://via.placeholder.com/300",
  },
];

export default function App() {
  const [open, setOpen] = useState(false); // ✅ FIX CHÍNH Ở ĐÂY
  const [schedule, setSchedule] = useState<any[]>([]);
  const [form] = Form.useForm();

  const addToSchedule = (item: any) => {
    setSchedule([...schedule, item]);
  };

  const removeItem = (index: number) => {
    const newList = [...schedule];
    newList.splice(index, 1);
    setSchedule(newList);
  };

  return (
    <div style={{ padding: 20 }}>
      <Tabs defaultActiveKey="1">
        {/* TRANG CHỦ */}
        <Tabs.TabPane tab="Trang chủ" key="1">
          <Row gutter={16}>
            {data.map((item) => (
              <Col span={8} key={item.id}>
                <Card
                  cover={<img src={item.image} />}
                  actions={[
                    <Button onClick={() => addToSchedule(item)}>
                      Thêm
                    </Button>,
                  ]}
                >
                  <p>{item.name}</p>
                  <p>{item.price}</p>
                </Card>
              </Col>
            ))}
          </Row>
        </Tabs.TabPane>

        {/* LỊCH TRÌNH */}
        <Tabs.TabPane tab="Lịch trình" key="2">
          <List
            bordered
            dataSource={schedule}
            renderItem={(item, index) => (
              <List.Item
                actions={[
                  <Button danger onClick={() => removeItem(index)}>
                    Xóa
                  </Button>,
                ]}
              >
                {item.name} - {item.price}
              </List.Item>
            )}
          />
        </Tabs.TabPane>

        {/* ADMIN */}
        <Tabs.TabPane tab="Admin" key="3">
          <Button type="primary" onClick={() => setOpen(true)}>
            Thêm địa điểm
          </Button>

          {/* 🔥 FIX Ở ĐÂY */}
          <Modal
            title="Thêm địa điểm"
            visible={open}   // ✅ dùng visible để tránh lỗi version
            onCancel={() => setOpen(false)}
            onOk={() => form.submit()}
          >
            <Form form={form} layout="vertical">
              <Form.Item name="name" label="Tên">
                <Input />
              </Form.Item>

              <Form.Item name="price" label="Giá">
                <InputNumber style={{ width: "100%" }} />
              </Form.Item>
            </Form>
          </Modal>
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}