
import { useState, useEffect } from 'react';
import { Button, Input, Table, Modal, Form, Select } from 'antd';

const { Option } = Select;

/* ================= GAME ĐOÁN SỐ ================= */
const GuessGame = () => {
  const [random, setRandom] = useState(Math.floor(Math.random() * 100) + 1);
  const [guess, setGuess] = useState('');
  const [result, setResult] = useState('');
  const [count, setCount] = useState(10);

  const handleGuess = () => {
    const num = Number(guess);
    if (!guess || count <= 0) return;

    if (num === random) {
      setResult('🎉 Chúc mừng! Bạn đoán đúng!');
    } else if (num < random) {
      setResult('⬇️ Bạn đoán quá thấp!');
    } else {
      setResult('⬆️ Bạn đoán quá cao!');
    }

    setCount(count - 1);

    if (count - 1 === 0 && num !== random) {
      setResult(`❌ Hết lượt! Số đúng là ${random}`);
    }
  };

  const reset = () => {
    setRandom(Math.floor(Math.random() * 100) + 1);
    setGuess('');
    setResult('');
    setCount(10);
  };

  return (
    <div>
      <h2>🎮 Game đoán số</h2>
      <p>Còn {count} lượt</p>

      <Input
        value={guess}
        onChange={(e) => setGuess(e.target.value)}
        style={{ width: 200 }}
      />

      <Button onClick={handleGuess} type="primary" style={{ marginLeft: 10 }}>
        Đoán
      </Button>

      <Button onClick={reset} style={{ marginLeft: 10 }}>
        Reset
      </Button>

      <p>{result}</p>
    </div>
  );
};

/* ================= LOCAL STORAGE ================= */
const save = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};
const load = (key: string) => JSON.parse(localStorage.getItem(key) || '[]');

/* ================= QUẢN LÝ HỌC TẬP ================= */
const StudyManager = () => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [goal, setGoal] = useState(0);

  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    setSubjects(load('subjects'));
    setLessons(load('lessons'));
    setGoal(load('goal') || 0);
  }, []);

  const addSubject = (name: string) => {
    if (!name) return;
    const data = [...subjects, { id: Date.now(), name }];
    setSubjects(data);
    save('subjects', data);
  };

  const addLesson = (values: any) => {
    const data = [...lessons, { ...values, id: Date.now() }];
    setLessons(data);
    save('lessons', data);
    setOpen(false);
    form.resetFields();
  };

  const deleteLesson = (id: number) => {
    const data = lessons.filter((i) => i.id !== id);
    setLessons(data);
    save('lessons', data);
  };

  const setNewGoal = (value: string) => {
    const num = Number(value);
    setGoal(num);
    save('goal', num);
  };

  const total = lessons.reduce((sum, i) => sum + Number(i.duration || 0), 0);

  const columns = [
    { title: 'Môn', dataIndex: 'subject' },
    { title: 'Thời gian', dataIndex: 'time' },
    { title: 'Giờ', dataIndex: 'duration' },
    { title: 'Nội dung', dataIndex: 'content' },
    {
      title: 'Xóa',
      render: (_: any, r: any) => (
        <Button danger onClick={() => deleteLesson(r.id)}>
          Xóa
        </Button>
      ),
    },
  ];

  return (
    <div style={{ marginTop: 40 }}>
      <h2>📚 Quản lý học tập</h2>

      <Input.Search
        placeholder="Thêm môn học"
        enterButton="Thêm"
        onSearch={addSubject}
        style={{ width: 300 }}
      />

      <ul>
        {subjects.map((s) => (
          <li key={s.id}>{s.name}</li>
        ))}
      </ul>

      <Button type="primary" onClick={() => setOpen(true)}>
        Thêm lịch học
      </Button>

      <Table dataSource={lessons} columns={columns} rowKey="id" />

      <h3>Mục tiêu tháng</h3>
      <Input.Search
        placeholder="Nhập số giờ"
        enterButton="Lưu"
        onSearch={setNewGoal}
        style={{ width: 300 }}
      />

      <p>
        🎯 Mục tiêu: {goal} | Đã học: {total} →{' '}
        {total >= goal ? '✅ Đạt' : '❌ Chưa đạt'}
      </p>

      <Modal
        visible={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={addLesson} layout="vertical">
          <Form.Item name="subject" label="Môn" rules={[{ required: true }]}>
            <Select>
              {subjects.map((s) => (
                <Option key={s.id} value={s.name}>
                  {s.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="time" label="Thời gian">
            <Input />
          </Form.Item>

          <Form.Item name="duration" label="Giờ">
            <Input />
          </Form.Item>

          <Form.Item name="content" label="Nội dung">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

/* ================= MAIN ================= */
export default () => {
  return (
    <div style={{ padding: 20 }}>
      <GuessGame />
      <StudyManager />
    </div>
  );
};
