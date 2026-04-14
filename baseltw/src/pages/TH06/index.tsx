import { useState } from "react";
import {
  Layout,
  Card,
  Row,
  Col,
  Button,
  Select,
  Slider,
  Rate,
  List,
  InputNumber,
  Statistic,
  Progress,
  Drawer,
  Form,
  Input,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { Pie } from "@ant-design/plots";

const { Header, Content } = Layout;
const { Option } = Select;

const dataDefault = [
  {
    id: 1,
    name: "Đà Nẵng",
    type: "biển",
    price: 300,
    rating: 4,
    img: "https://picsum.photos/300/200",
  },
  {
    id: 2,
    name: "Sa Pa",
    type: "núi",
    price: 200,
    rating: 4,
    img: "https://picsum.photos/300/201",
  },
  {
    id: 3,
    name: "Hà Nội",
    type: "thành phố",
    price: 150,
    rating: 5,
    img: "https://picsum.photos/300/202",
  },
];

export default function TH06() {
  const [data, setData] = useState<any[]>(dataDefault);
  const [filter, setFilter] = useState<string>("");
  const [price, setPrice] = useState<number>(500);
  const [plan, setPlan] = useState<any[]>([]);
  const [budget, setBudget] = useState<number>(1000);
  const [open, setOpen] = useState<boolean>(false);

  const filtered = data.filter(
    (item) =>
      (!filter || item.type === filter) && item.price <= price
  );

  const total = plan.reduce((sum, item) => sum + item.price, 0);

  const chartData = [
    { type: "Ăn uống", value: total * 0.3 },
    { type: "Di chuyển", value: total * 0.4 },
    { type: "Lưu trú", value: total * 0.3 },
  ];

  const config = {
    data: chartData,
    angleField: "value",
    colorField: "type",
    label: {
      type: "inner",
    },
  };

  return (
    <Layout>
      {/* HEADER */}
      <Header style={{ color: "#fff", fontSize: 20 }}>
        🌍 Travel Planner
      </Header>

      <Content style={{ padding: 20 }}>
        {/* FILTER */}
        <Card style={{ marginBottom: 20 }}>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Select
                placeholder="Chọn loại"
                style={{ width: "100%" }}
                onChange={(value) => setFilter(value)}
                allowClear
              >
                <Option value="biển">Biển</Option>
                <Option value="núi">Núi</Option>
                <Option value="thành phố">Thành phố</Option>
              </Select>
            </Col>

            <Col xs={24} md={8}>
              <Slider
                min={0}
                max={500}
                defaultValue={500}
                onChange={(value) => setPrice(value as number)}
              />
            </Col>

            <Col xs={24} md={8}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setOpen(true)}
                block
              >
                Thêm địa điểm
              </Button>
            </Col>
          </Row>
        </Card>

        {/* DESTINATIONS */}
        <Row gutter={[16, 16]}>
          {filtered.map((item) => (
            <Col xs={24} sm={12} md={8} key={item.id}>
              <Card
                hoverable
                cover={<img src={item.img} alt="" />}
                actions={[
                  <Button
                    onClick={() => setPlan([...plan, item])}
                  >
                    Thêm
                  </Button>,
                ]}
              >
                <Card.Meta
                  title={item.name}
                  description={item.type}
                />
                <Rate disabled defaultValue={item.rating} />
                <div>{item.price}$</div>
              </Card>
            </Col>
          ))}
        </Row>

        {/* PLAN */}
        <Card title="📅 Lịch trình" style={{ marginTop: 20 }}>
          <List
            dataSource={plan}
            renderItem={(item, index) => (
              <List.Item
                actions={[
                  <Button
                    danger
                    onClick={() =>
                      setPlan(
                        plan.filter((_, i) => i !== index)
                      )
                    }
                  >
                    Xóa
                  </Button>,
                ]}
              >
                {item.name} - {item.price}$
              </List.Item>
            )}
          />
        </Card>

        {/* BUDGET */}
        <Card title="💰 Ngân sách" style={{ marginTop: 20 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Statistic title="Tổng chi" value={total} />
            </Col>

            <Col span={8}>
              <InputNumber
                value={budget}
                onChange={(v) => setBudget(v || 0)}
              />
            </Col>

            <Col span={8}>
              <Progress
                percent={
                  budget ? Math.min((total / budget) * 100, 100) : 0
                }
              />
            </Col>
          </Row>

          <div style={{ marginTop: 20 }}>
            <Pie {...config} />
          </div>
        </Card>
      </Content>

      {/* DRAWER (FIXED: visible instead of open) */}
      <Drawer
        title="Thêm địa điểm"
        visible={open}
        onClose={() => setOpen(false)}
      >
        <Form
          onFinish={(values: any) => {
            setData([
              ...data,
              { ...values, id: Date.now() },
            ]);
            setOpen(false);
          }}
        >
          <Form.Item
            name="name"
            rules={[{ required: true, message: "Nhập tên!" }]}
          >
            <Input placeholder="Tên địa điểm" />
          </Form.Item>

          <Form.Item name="type">
            <Select placeholder="Loại">
              <Option value="biển">Biển</Option>
              <Option value="núi">Núi</Option>
              <Option value="thành phố">Thành phố</Option>
            </Select>
          </Form.Item>

          <Form.Item name="price">
            <InputNumber
              placeholder="Giá"
              style={{ width: "100%" }}
            />
          </Form.Item>

          <Form.Item name="rating">
            <InputNumber min={1} max={5} />
          </Form.Item>

          <Button htmlType="submit" type="primary" block>
            Lưu
          </Button>
        </Form>
      </Drawer>
    </Layout>
  );
}