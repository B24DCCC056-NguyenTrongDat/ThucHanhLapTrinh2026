import { useState, useEffect } from 'react';
import {
  Tabs, Table, Button, Modal, Form,
  Input, Select, DatePicker, InputNumber
} from 'antd';

const { TabPane } = Tabs;

/* STORAGE */
const getData = (key: string) =>
  JSON.parse(localStorage.getItem(key) || '[]');

const setData = (key: string, data: any) =>
  localStorage.setItem(key, JSON.stringify(data));

const th04 : React.FC = () =>{
  const [tab, setTab] = useState('1');

  /* DATA */
  const [soList, setSoList] = useState<any[]>([]);
  const [qdList, setQdList] = useState<any[]>([]);
  const [fieldList, setFieldList] = useState<any[]>([]);
  const [vbList, setVbList] = useState<any[]>([]);

  const loadAll = () => {
    setSoList(getData('sovanbang'));
    setQdList(getData('quyetdinh'));
    setFieldList(getData('truong'));
    setVbList(getData('vanbang'));
  };

  useEffect(() => loadAll(), []);

  /* ================= SỔ ================= */
  const [openSo, setOpenSo] = useState(false);
  const [formSo] = Form.useForm();

  const addSo = (v: any) => {
    const data = getData('sovanbang');
    data.push({ id: Date.now(), nam: v.nam, currentNumber: 0 });
    setData('sovanbang', data);
    setOpenSo(false);
    loadAll();
  };

  /* ================= QUYẾT ĐỊNH ================= */
  const [openQD, setOpenQD] = useState(false);
  const [formQD] = Form.useForm();

  const addQD = (v: any) => {
    const data = getData('quyetdinh');
    data.push({
      id: Date.now(),
      ...v,
      ngayBanHanh: v.ngayBanHanh.format('YYYY-MM-DD'),
      soLuotTraCuu: 0
    });
    setData('quyetdinh', data);
    setOpenQD(false);
    loadAll();
  };

  /* ================= FIELD ================= */
  const [openF, setOpenF] = useState(false);
  const [formF] = Form.useForm();

  const addF = (v: any) => {
    const data = getData('truong');
    data.push({ id: Date.now(), ...v });
    setData('truong', data);
    setOpenF(false);
    loadAll();
  };

  /* ================= VĂN BẰNG ================= */
  const [openVB, setOpenVB] = useState(false);
  const [formVB] = Form.useForm();

  const addVB = (v: any) => {
    const vb = getData('vanbang');
    const so = getData('sovanbang');

    const qd = qdList.find((x: any) => x.id === v.quyetDinhId);
    const soObj = so.find((s: any) => s.id === qd.soVanBangId);

    const soVaoSo = soObj.currentNumber + 1;
    soObj.currentNumber++;

    setData('sovanbang', so);

    vb.push({
      id: Date.now(),
      ...v,
      soVaoSo,
      ngaySinh: v.ngaySinh.format('YYYY-MM-DD'),
      extra: v.extra || {}
    });

    setData('vanbang', vb);
    setOpenVB(false);
    loadAll();
  };

  /* ================= TRA CỨU ================= */
  const [searchResult, setSearchResult] = useState([]);
  const [formSearch] = Form.useForm();

  const search = (v: any) => {
    const filled = Object.values(v).filter(x => x);
    if (filled.length < 2) {
      alert('Nhập ít nhất 2 điều kiện');
      return;
    }

    let data = getData('vanbang');

    data = data.filter((x: any) =>
      (!v.soHieu || x.soHieu === v.soHieu) &&
      (!v.msv || x.msv === v.msv) &&
      (!v.hoTen || x.hoTen.includes(v.hoTen))
    );

    setSearchResult(data);

    const qd = getData('quyetdinh');
    data.forEach((vb: any) => {
      const q = qd.find((x: any) => x.id === vb.quyetDinhId);
      if (q) q.soLuotTraCuu++;
    });
    setData('quyetdinh', qd);
  };

  return (
    <Tabs activeKey={tab} onChange={setTab}>

      {/* SỔ */}
      <TabPane tab="Sổ" key="1">
        <Button onClick={() => setOpenSo(true)}>Thêm</Button>
        <Table rowKey="id" dataSource={soList}
          columns={[
            { title: 'Năm', dataIndex: 'nam' },
            { title: 'Số', dataIndex: 'currentNumber' }
          ]} />

        <Modal open={openSo} onOk={() => formSo.submit()} onCancel={() => setOpenSo(false)}>
          <Form form={formSo} onFinish={addSo}>
            <Form.Item name="nam" label="Năm" required><Input /></Form.Item>
          </Form>
        </Modal>
      </TabPane>

      {/* QĐ */}
      <TabPane tab="Quyết định" key="2">
        <Button onClick={() => setOpenQD(true)}>Thêm</Button>
        <Table rowKey="id" dataSource={qdList}
          columns={[
            { title: 'Số QĐ', dataIndex: 'soQD' },
            { title: 'Ngày', dataIndex: 'ngayBanHanh' },
            { title: 'Lượt', dataIndex: 'soLuotTraCuu' }
          ]} />

        <Modal open={openQD} onOk={() => formQD.submit()} onCancel={() => setOpenQD(false)}>
          <Form form={formQD} onFinish={addQD}>
            <Form.Item name="soQD" label="Số QĐ"><Input /></Form.Item>
            <Form.Item name="ngayBanHanh"><DatePicker /></Form.Item>
            <Form.Item name="soVanBangId">
              <Select options={soList.map(s => ({ label: s.nam, value: s.id }))} />
            </Form.Item>
          </Form>
        </Modal>
      </TabPane>

      {/* FIELD */}
      <TabPane tab="Field" key="3">
        <Button onClick={() => setOpenF(true)}>Thêm</Button>
        <Table rowKey="id" dataSource={fieldList}
          columns={[
            { title: 'Tên', dataIndex: 'ten' },
            { title: 'Kiểu', dataIndex: 'kieu' }
          ]} />

        <Modal open={openF} onOk={() => formF.submit()} onCancel={() => setOpenF(false)}>
          <Form form={formF} onFinish={addF}>
            <Form.Item name="ten"><Input /></Form.Item>
            <Form.Item name="kieu">
              <Select options={[
                { label: 'String', value: 'string' },
                { label: 'Number', value: 'number' },
                { label: 'Date', value: 'date' }
              ]} />
            </Form.Item>
          </Form>
        </Modal>
      </TabPane>

      {/* VĂN BẰNG */}
      <TabPane tab="Văn bằng" key="4">
        <Button onClick={() => setOpenVB(true)}>Thêm</Button>

        <Table rowKey="id" dataSource={vbList}
          columns={[
            { title: 'Số hiệu', dataIndex: 'soHieu' },
            { title: 'MSV', dataIndex: 'msv' },
            { title: 'Số vào sổ', dataIndex: 'soVaoSo' }
          ]} />

        <Modal open={openVB} onOk={() => formVB.submit()} onCancel={() => setOpenVB(false)}>
          <Form form={formVB} onFinish={addVB}>
            <Form.Item name="soHieu"><Input /></Form.Item>
            <Form.Item name="msv"><Input /></Form.Item>
            <Form.Item name="hoTen"><Input /></Form.Item>
            <Form.Item name="ngaySinh"><DatePicker /></Form.Item>

            <Form.Item name="quyetDinhId">
              <Select options={qdList.map(q => ({ label: q.soQD, value: q.id }))} />
            </Form.Item>

            {fieldList.map((f: any) => (
              <Form.Item key={f.id} name={['extra', f.ten]} label={f.ten}>
                {
                  f.kieu === 'string' ? <Input /> :
                  f.kieu === 'number' ? <InputNumber /> :
                  <DatePicker />
                }
              </Form.Item>
            ))}
          </Form>
        </Modal>
      </TabPane>

      {/* TRA CỨU */}
      <TabPane tab="Tra cứu" key="5">
        <Form form={formSearch} onFinish={search}>
          <Form.Item name="soHieu"><Input placeholder="Số hiệu" /></Form.Item>
          <Form.Item name="msv"><Input placeholder="MSV" /></Form.Item>
          <Form.Item name="hoTen"><Input placeholder="Họ tên" /></Form.Item>
          <Button htmlType="submit">Search</Button>
        </Form>

        <Table rowKey="id" dataSource={searchResult}
          columns={[
            { title: 'Số hiệu', dataIndex: 'soHieu' },
            { title: 'MSV', dataIndex: 'msv' },
            { title: 'Số vào sổ', dataIndex: 'soVaoSo' }
          ]} />
      </TabPane>

    </Tabs>
  );
};
export default th04;