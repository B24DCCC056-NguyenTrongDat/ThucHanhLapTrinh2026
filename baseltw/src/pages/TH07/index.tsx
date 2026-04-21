import { useState } from "react";
import {
  Layout,
  Menu,
  Card,
  Row,
  Col,
  Input,
  Tag,
  Button,
  Table,
  Typography,
  Space,
} from "antd";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

// ================= DATA =================
type Post = {
  id: number;
  title: string;
  summary: string;
  content: string;
  author: string;
  tags: string[];
  views: number;
  status: "draft" | "published";
  image: string;
};

const initialData: Post[] = [
  {
    id: 1,
    title: "Học React cơ bản",
    summary: "Giới thiệu React",
    content: "React là thư viện JS để xây dựng UI...",
    author: "Đạt",
    tags: ["react"],
    views: 10,
    status: "published",
    image: "https://picsum.photos/300/200",
  },
  {
    id: 2,
    title: "Học UmiJS",
    summary: "Framework mạnh mẽ",
    content: "UmiJS giúp quản lý routing...",
    author: "Đạt",
    tags: ["umi"],
    views: 5,
    status: "draft",
    image: "https://picsum.photos/300/201",
  },
];

export default function TH07() {
  const [posts, setPosts] = useState<Post[]>(initialData);
  const [page, setPage] = useState("home");
  const [selected, setSelected] = useState<Post | null>(null);
  const [search, setSearch] = useState("");

  // ================= HOME =================
  const renderHome = () => {
    const filtered = posts.filter((p) =>
      p.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
      <>
        <Title level={3}> Danh sách bài viết</Title>

        <Input
          placeholder="🔍 Tìm kiếm bài viết..."
          style={{ marginBottom: 20 }}
          onChange={(e) => setSearch(e.target.value)}
        />

        <Row gutter={[16, 16]}>
          {filtered.map((post) => (
            <Col xs={24} sm={12} md={8} key={post.id}>
              <Card
                hoverable
                cover={<img src={post.image} />}
                onClick={() => {
                  setSelected(post);
                  setPage("detail");
                }}
              >
                <Title level={5}>{post.title}</Title>
                <Text>{post.summary}</Text>

                <div style={{ marginTop: 10 }}>
                  {post.tags.map((t) => (
                    <Tag color="blue" key={t}>
                      {t}
                    </Tag>
                  ))}
                </div>

                <Text type="secondary">👁 {post.views} lượt xem</Text>
              </Card>
            </Col>
          ))}
        </Row>
      </>
    );
  };

  // ================= DETAIL =================
  const renderDetail = () => {
    if (!selected) return null;

    return (
      <div>
        <Button onClick={() => setPage("home")}>
          ⬅ Quay lại
        </Button>

        <Title>{selected.title}</Title>
        <Text type="secondary">Tác giả: {selected.author}</Text>

        <p style={{ marginTop: 20 }}>{selected.content}</p>

        <div>
          {selected.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>

        <Text>👁 {selected.views + 1} lượt xem</Text>
      </div>
    );
  };

  // ================= ADMIN =================
  const renderAdmin = () => {
    const columns = [
      { title: "Tiêu đề", dataIndex: "title" },
      { title: "Trạng thái", dataIndex: "status" },
      { title: "Views", dataIndex: "views" },
      {
        title: "Hành động",
        render: (_: any, record: Post) => (
          <Space>
            <Button
              danger
              onClick={() =>
                setPosts(posts.filter((p) => p.id !== record.id))
              }
            >
              Xóa
            </Button>
          </Space>
        ),
      },
    ];

    return (
      <>
        <Title level={3}>Quản lý bài viết</Title>

        <Button
          type="primary"
          style={{ marginBottom: 20 }}
          onClick={() =>
            setPosts([
              ...posts,
              {
                id: Date.now(),
                title: "Bài mới",
                summary: "Mô tả...",
                content: "Nội dung...",
                author: "Admin",
                tags: ["react"],
                views: 0,
                status: "draft",
                image: "https://picsum.photos/300/202",
              },
            ])
          }
        >
          ➕ Thêm bài viết
        </Button>

        <Table columns={columns} dataSource={posts} rowKey="id" />
      </>
    );
  };

  // ================= ABOUT =================
  const renderAbout = () => {
    return (
      <div>
        <Title> Giới thiệu</Title>
        <p>Tác giả: Nguyễn Đạt</p>
        <p>Kỹ năng: React, UmiJS</p>
        <p>Project TH07 - Blog cá nhân</p>
      </div>
    );
  };

  return (
    <Layout>
      {/* HEADER */}
      <Header>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[page]}
          onClick={(e) => setPage(e.key)}
          items={[
            { key: "home", label: "Trang chủ" },
            { key: "admin", label: "Quản lý" },
            { key: "about", label: "Giới thiệu" },
          ]}
        />
      </Header>

      {/* CONTENT */}
      <Content style={{ padding: 30 }}>
        {page === "home" && renderHome()}
        {page === "detail" && renderDetail()}
        {page === "admin" && renderAdmin()}
        {page === "about" && renderAbout()}
      </Content>
    </Layout>
  );
}