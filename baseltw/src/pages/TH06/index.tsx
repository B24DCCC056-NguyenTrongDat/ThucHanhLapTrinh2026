import { useState } from "react";
import {
  Layout, Card, Row, Col, Typography, Divider, 
  Table, Progress, Alert, Space, Statistic, InputNumber, Badge, Radio
} from "antd";
import { 
  DollarCircleOutlined, 
  CalculatorOutlined,
  RocketOutlined,
  CoffeeOutlined
} from "@ant-design/icons";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

export default function SamSonUltimatePlanner() {
  // Cài đặt cố định
  const numPeople = 4;
  const budgetLimit = 3000000;

  // State quản lý các lựa chọn
  const [days, setDays] = useState<number>(2);
  const [nights, setNights] = useState<number>(1);
  const [playTrips, setPlayTrips] = useState<number>(1); 
  const [foodType, setFoodType] = useState<number>(50000); // Mặc định 50k

  // Đơn giá cố định
  const PRICE_PER_DAY = 300000;
  const PRICE_PER_NIGHT = 500000;
  const PRICE_PER_PLAY = 100000; 

  // LOGIC TÍNH TOÁN
  // Giả định số bữa ăn chính = số ngày ở (ví dụ 2 ngày thì 2 bữa chính)
  const numMeals = days; 
  const hotelCost = (days * PRICE_PER_DAY) + (nights * PRICE_PER_NIGHT);
  const playCost = playTrips * PRICE_PER_PLAY * numPeople;
  const foodCost = foodType * numPeople * numMeals;
  
  const totalSpent = hotelCost + playCost + foodCost;
  const balance = budgetLimit - totalSpent;

  const dataSource = [
    {
      key: '1',
      service: 'Khách sạn (Ngày + Đêm)',
      details: `${days} ngày, ${nights} đêm`,
      total: hotelCost
    },
    {
      key: '2',
      service: 'Vui chơi Sun World',
      details: `${playTrips} lượt x 4 người`,
      total: playCost
    },
    {
      key: '3',
      service: `Tiền ăn (${foodType === 200000 ? 'Hải sản' : 'Bình thường'})`,
      details: `${numMeals} bữa x 4 người`,
      total: foodCost
    }
  ];

  const columns = [
    { title: 'Hạng mục', dataIndex: 'service', key: 'service' },
    { title: 'Chi tiết', dataIndex: 'details', key: 'details' },
    { 
      title: 'Thành tiền', 
      dataIndex: 'total', 
      key: 'total', 
      render: (val: number) => <Text strong>{val.toLocaleString()}đ</Text> 
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh", backgroundColor: "#f4f7f9" }}>
      <Header style={{ background: "#001529", padding: "15px 0", height: "auto" }}>
        <div style={{ textAlign: 'center' }}>
          <Title level={3} style={{ color: "white", margin: 0 }}>
            HỆ THỐNG QUẢN LÝ CHI PHÍ SẦM SƠN
          </Title>
          <Text style={{ color: "#aaa" }}>Ngân sách mục tiêu: 3.000.000đ</Text>
        </div>
      </Header>

      <Content style={{ padding: "20px", maxWidth: "1100px", margin: "0 auto" }}>
        <Row gutter={[20, 20]}>
          
          {/* PHẦN ĐIỀU CHỈNH */}
          <Col xs={24} md={10}>
            <Card title={<span><CalculatorOutlined /> Thiết lập chuyến đi</span>} bordered={false}>
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <div style={{ marginBottom: 4 }}><Text strong>Thời gian lưu trú:</Text></div>
                  <Space>
                    <InputNumber min={1} addonBefore="Ngày" value={days} onChange={(v) => setDays(v || 1)} />
                    <InputNumber min={0} addonBefore="Đêm" value={nights} onChange={(v) => setNights(v || 0)} />
                  </Space>
                </div>

                <div>
                  <div style={{ marginBottom: 4 }}><Text strong>Số lượt vui chơi (100k/người):</Text></div>
                  <InputNumber min={1} style={{ width: '100%' }} value={playTrips} onChange={(v) => setPlayTrips(v || 0)} />
                </div>

                <div>
                  <div style={{ marginBottom: 8 }}><Text strong><CoffeeOutlined /> Chế độ ăn uống (mỗi người):</Text></div>
                  <Radio.Group value={foodType} onChange={(e) => setFoodType(e.target.value)}>
                    <Radio.Button value={50000}>Bình thường (50k)</Radio.Button>
                    <Radio.Button value={200000}>Hải sản (200k)</Radio.Button>
                  </Radio.Group>
                </div>
              </Space>

              <Divider />
              <Alert
                message="Cách tính tiền ăn"
                description={`Lấy ${numPeople} người x ${numMeals} bữa x ${foodType.toLocaleString()}đ.`}
                type="info"
                showIcon
              />
            </Card>
          </Col>

          {/* PHẦN KẾT QUẢ */}
          <Col xs={24} md={14}>
            <Card title={<span><DollarCircleOutlined /> Tổng kết ngân sách</span>} bordered={false}>
              <Table 
                dataSource={dataSource} 
                columns={columns} 
                pagination={false} 
                size="small" 
              />
              
              <div style={{ 
                marginTop: 25, 
                padding: 20, 
                background: balance < 0 ? '#fff2f0' : '#f6ffed', 
                borderRadius: 8,
                border: `1px solid ${balance < 0 ? '#ffccc7' : '#b7eb8f'}`
              }}>
                <Statistic 
                  title="TỔNG CHI PHÍ DỰ KIẾN" 
                  value={totalSpent} 
                  precision={0} 
                  valueStyle={{ color: balance < 0 ? '#cf1322' : '#3f8600' }}
                  suffix="VNĐ" 
                />
                <div style={{ marginTop: 10 }}>
                  <Text strong>Còn lại trong quỹ 3tr: </Text>
                  <Text strong style={{ color: balance < 0 ? '#cf1322' : '#3f8600', fontSize: '16px' }}>
                    {balance.toLocaleString()}đ
                  </Text>
                </div>
              </div>

              <div style={{ marginTop: 20 }}>
                <Text strong>Phần trăm ngân sách đã dùng:</Text>
                <Progress 
                  percent={Math.round((totalSpent / budgetLimit) * 100)} 
                  status={balance < 0 ? "exception" : "active"}
                  strokeColor={balance < 0 ? "#ff4d4f" : (totalSpent > 2500000 ? "#faad14" : "#52c41a")}
                />
              </div>
            </Card>

            <Card style={{ marginTop: 20 }}>
              <Title level={5}><RocketOutlined /> Lời khuyên hệ thống:</Title>
              {balance >= 0 ? (
                <Badge status="success" text=" MAY VẪN ĐỦ" />
              ) : (
                <Badge status="error" text="ĐÉO ĐỦ RỒI" />
              )}
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
}