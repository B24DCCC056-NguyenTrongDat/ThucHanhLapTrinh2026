import { useState } from 'react';
import {
  Layout, Menu, Card, Row, Col, Statistic, Table, Button,
  Modal, Form, Input, DatePicker, Select, Tag, Popconfirm, Progress
} from 'antd';
import { Column, Line } from '@ant-design/plots';

const { Header, Content, Sider } = Layout;

export default function App() {
  const [page, setPage] = useState('dashboard');

  const [workouts, setWorkouts] = useState<any[]>([]);
  const [openWorkout, setOpenWorkout] = useState(false);
  const [form] = Form.useForm();

  // ================= WORKOUT =================
  const addWorkout = (values:any) => {
    setWorkouts([...workouts, { ...values, key: Date.now() }]);
    setOpenWorkout(false);
    form.resetFields();
  };

  const workoutColumns = [
    { title: 'Ngày', dataIndex: 'date' },
    { title: 'Loại', dataIndex: 'type' },
    { title: 'Thời lượng', dataIndex: 'duration' },
    { title: 'Calo', dataIndex: 'calories' },
    {
      title: 'Hành động',
      render: (_:any, record:any) => (
        <Popconfirm
          title="Bạn có chắc muốn xóa?"
          onConfirm={() =>
            setWorkouts(workouts.filter(w => w.key !== record.key))
          }
        >
          <Button danger>Xóa</Button>
        </Popconfirm>
      )
    }
  ];

  // ================= HEALTH =================
  const calcBMI = (w:number,h:number) => w / ((h/100)**2);

  const getBMI = (bmi:number) => {
    if (bmi < 18.5) return {color:'blue', text:'Thiếu cân'};
    if (bmi < 25) return {color:'green', text:'Bình thường'};
    if (bmi < 30) return {color:'gold', text:'Thừa cân'};
    return {color:'red', text:'Béo phì'};
  };

  const healthData = [
    { key:1, date:'2026-04-28', weight:60, height:170 }
  ];

  const healthColumns = [
    { title:'Ngày', dataIndex:'date'},
    { title:'Cân nặng', dataIndex:'weight'},
    { title:'Chiều cao', dataIndex:'height'},
    {
      title:'BMI',
      render: (_:any, r:any)=>{
        const bmi = calcBMI(r.weight, r.height);
        const s = getBMI(bmi);
        return <Tag color={s.color}>{bmi.toFixed(1)} - {s.text}</Tag>
      }
    }
  ];

  // ================= DASHBOARD =================
  const columnConfig = {
    data: [
      { week:'T1', value:3 },
      { week:'T2', value:5 },
    ],
    xField:'week',
    yField:'value'
  };

  const lineConfig = {
    data: [
      { date:'1', weight:60 },
      { date:'2', weight:59 },
    ],
    xField:'date',
    yField:'weight'
  };

  // ================= GOALS =================
  const [goals, setGoals] = useState<any[]>([]);

  // ================= EXERCISES =================
  const exercises = [
    { name: 'Push Up', muscle: 'Chest', level: 'Dễ' },
  ];

  // ================= RENDER =================
  const renderPage = () => {
    if (page === 'dashboard') {
      return (
        <>
          <Row gutter={16}>
            <Col span={6}><Card><Statistic title="Buổi tập" value={workouts.length} /></Card></Col>
            <Col span={6}><Card><Statistic title="Calo" value={1000} /></Card></Col>
            <Col span={6}><Card><Statistic title="Streak" value={3} /></Card></Col>
            <Col span={6}><Card><Statistic title="%" value={70} /></Card></Col>
          </Row>

          <Column {...columnConfig} />
          <Line {...lineConfig} />
        </>
      );
    }

    if (page === 'workout') {
      return (
        <>
          <Button type="primary" onClick={()=>setOpenWorkout(true)}>Thêm</Button>
          <Table columns={workoutColumns} dataSource={workouts} />

          <Modal
            visible={openWorkout}
            onCancel={()=>setOpenWorkout(false)}
            onOk={()=>form.submit()}
          >
            <Form form={form} onFinish={addWorkout}>
              <Form.Item name="date" label="Ngày">
                <DatePicker style={{width:'100%'}} />
              </Form.Item>
              <Form.Item name="type" label="Loại">
                <Select options={[
                  {value:'Cardio'}, {value:'Yoga'}
                ]}/>
              </Form.Item>
              <Form.Item name="duration" label="Thời lượng">
                <Input />
              </Form.Item>
              <Form.Item name="calories" label="Calo">
                <Input />
              </Form.Item>
            </Form>
          </Modal>
        </>
      );
    }

    if (page === 'health') {
      return <Table columns={healthColumns} dataSource={healthData} />;
    }

    if (page === 'goals') {
      return (
        <>
          <Button onClick={()=>setGoals([...goals,{name:'Giảm cân',percent:50}])}>
            Thêm mục tiêu
          </Button>
          {goals.map((g,i)=>(
            <Card key={i} title={g.name} style={{marginTop:10}}>
              <Progress percent={g.percent}/>
            </Card>
          ))}
        </>
      );
    }

    if (page === 'exercises') {
      return (
        <Row gutter={16}>
          {exercises.map((e,i)=>(
            <Col span={8} key={i}>
              <Card title={e.name}>
                <Tag color="green">{e.level}</Tag>
                <p>{e.muscle}</p>
              </Card>
            </Col>
          ))}
        </Row>
      );
    }

    return null;
  };

  return (
    <Layout>
      <Sider>
        <Menu
          theme="dark"
          onClick={(e)=>setPage(e.key)}
          items={[
            {key:'dashboard', label:'Dashboard'},
            {key:'workout', label:'Workout'},
            {key:'health', label:'Health'},
            {key:'goals', label:'Goals'},
            {key:'exercises', label:'Exercises'},
          ]}
        />
      </Sider>
      <Layout>
        <Header style={{color:'#fff'}}>Fitness App</Header>
        <Content style={{padding:20}}>
          {renderPage()}
        </Content>
      </Layout>
    </Layout>
  );
}