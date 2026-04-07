import { useState } from "react";
import {
  Button,
  Card,
  List,
  Select,
  Table,
  Input,
  Form,
  Modal,
  Menu,
  message,
} from "antd";

const { Option } = Select;

/* ================= BÀI 1: OẲN TÙ TÌ ================= */
const choices = ["Kéo", "Búa", "Bao"];

const RPSGame = () => {
  const [history, setHistory] = useState<any[]>([]);

  const play = (userChoice: string) => {
    const computer = choices[Math.floor(Math.random() * 3)];

    let result = "Hòa";
    if (
      (userChoice === "Kéo" && computer === "Bao") ||
      (userChoice === "Búa" && computer === "Kéo") ||
      (userChoice === "Bao" && computer === "Búa")
    ) {
      result = "Thắng";
    } else if (userChoice !== computer) {
      result = "Thua";
    }

    const newItem = {
      id: Date.now(),
      user: userChoice,
      computer,
      result,
    };

    setHistory([newItem, ...history]);
  };

  return (
    <div>
      <h2>✊ Oẳn Tù Tì</h2>

      {choices.map((c) => (
        <Button key={c} onClick={() => play(c)} style={{ marginRight: 10 }}>
          {c}
        </Button>
      ))}

      <List
        header="Lịch sử"
        dataSource={history}
        renderItem={(item) => (
          <List.Item>
            Bạn: {item.user} | Máy: {item.computer} → {item.result}
          </List.Item>
        )}
      />
    </div>
  );
};

/* ================= BÀI 2 ================= */
const BankSystem = () => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);

  const [open, setOpen] = useState("");
  const [form] = Form.useForm();

  /* ===== ADD DATA ===== */
  const handleAdd = (values: any) => {
    const id = Date.now();

    if (open === "subject") {
      setSubjects([...subjects, { id, ...values }]);
    }
    if (open === "block") {
      setBlocks([...blocks, { id, ...values }]);
    }
    if (open === "question") {
      setQuestions([...questions, { id, ...values }]);
    }

    setOpen("");
    form.resetFields();
  };

  /* ===== CREATE EXAM ===== */
  const createExam = (values: any) => {
    const { subject, easy, medium, hard } = values;

    const filter = (level: string, count: number) => {
      const arr = questions.filter(
        (q) => q.subject === subject && q.level === level
      );
      if (arr.length < count) return null;
      return arr.slice(0, count);
    };

    const easyQ = filter("Dễ", easy || 0);
    const mediumQ = filter("Trung bình", medium || 0);
    const hardQ = filter("Khó", hard || 0);

    if (!easyQ || !mediumQ || !hardQ) {
      message.error("Không đủ câu hỏi!");
      return;
    }

    const exam = {
      id: Date.now(),
      subject,
      questions: [...easyQ, ...mediumQ, ...hardQ],
    };

    setExams([...exams, exam]);
    message.success("Tạo đề thành công!");
  };

  return (
    <div>
      <h2>🏫 Ngân hàng câu hỏi</h2>

      {/* BUTTONS */}
      <Button onClick={() => setOpen("block")}>Thêm khối</Button>
      <Button onClick={() => setOpen("subject")} style={{ marginLeft: 10 }}>
        Thêm môn
      </Button>
      <Button onClick={() => setOpen("question")} style={{ marginLeft: 10 }}>
        Thêm câu hỏi
      </Button>

      {/* TABLE */}
      <Table
        dataSource={questions}
        rowKey="id"
        columns={[
          { title: "Môn", dataIndex: "subject" },
          { title: "Khối", dataIndex: "block" },
          { title: "Nội dung", dataIndex: "content" },
          { title: "Độ khó", dataIndex: "level" },
        ]}
      />

      {/* CREATE EXAM */}
      <Card title="Tạo đề thi" style={{ marginTop: 20 }}>
        <Form onFinish={createExam}>
          <Form.Item name="subject" label="Môn" required>
            <Select>
              {subjects.map((s) => (
                <Option key={s.name}>{s.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="easy" label="Dễ">
            <Input type="number" />
          </Form.Item>

          <Form.Item name="medium" label="Trung bình">
            <Input type="number" />
          </Form.Item>

          <Form.Item name="hard" label="Khó">
            <Input type="number" />
          </Form.Item>

          <Button htmlType="submit" type="primary">
            Tạo đề
          </Button>
        </Form>
      </Card>

      {/* EXAMS */}
      <List
        header="Danh sách đề"
        dataSource={exams}
        renderItem={(e) => (
          <List.Item>
            {e.subject} - {e.questions.length} câu
          </List.Item>
        )}
      />

      {/* MODAL */}
      <Modal
        visible={!!open}
        onCancel={() => setOpen("")}
        onOk={() => form.submit()}
        title="Thêm dữ liệu"
      >
        <Form form={form} onFinish={handleAdd}>
          {open === "subject" && (
            <>
              <Form.Item name="code" label="Mã môn">
                <Input />
              </Form.Item>
              <Form.Item name="name" label="Tên môn">
                <Input />
              </Form.Item>
            </>
          )}

          {open === "block" && (
            <Form.Item name="name" label="Tên khối">
              <Input />
            </Form.Item>
          )}

          {open === "question" && (
            <>
              <Form.Item name="subject" label="Môn">
                <Select>
                  {subjects.map((s) => (
                    <Option key={s.name}>{s.name}</Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item name="block" label="Khối">
                <Select>
                  {blocks.map((b) => (
                    <Option key={b.name}>{b.name}</Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item name="content" label="Nội dung">
                <Input />
              </Form.Item>

              <Form.Item name="level" label="Độ khó">
                <Select>
                  <Option value="Dễ">Dễ</Option>
                  <Option value="Trung bình">Trung bình</Option>
                  <Option value="Khó">Khó</Option>
                </Select>
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
};

/* ================= MAIN ================= */
export default () => {
  const [tab, setTab] = useState("1");

  return (
    <div style={{ padding: 20 }}>
      <Menu mode="horizontal" onClick={(e) => setTab(e.key)}>
        <Menu.Item key="1">Bài 1</Menu.Item>
        <Menu.Item key="2">Bài 2</Menu.Item>
      </Menu>

      <div style={{ marginTop: 20 }}>
        {tab === "1" && <RPSGame />}
        {tab === "2" && <BankSystem />}
      </div>
    </div>
  );
};