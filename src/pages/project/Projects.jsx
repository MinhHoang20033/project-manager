import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Input,
  Table,
  Modal,
  Typography,
  Popconfirm,
  Space
} from "antd";

import { getProjects, addProject, deleteProject } from "../../utils/api";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;

export default function Projects() {

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getProjects();
      console.log("PROJECT API:", data);
      setProjects(data);
    } catch (err) {
      console.error("Fetch projects failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdd = async () => {
    if (!name.trim()) return;

    await addProject({
      name,
      desc,
      members: []
    });

    await fetchData();

    setName("");
    setDesc("");
    setOpen(false);
  };

  const handleDelete = async (id) => {
    await deleteProject(id);
    setProjects(prev => prev.filter(p => p._id !== id));
  };

  const filtered = projects.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      title: "Project Name",
      dataIndex: "name"
    },
    {
      title: "Description",
      dataIndex: "desc"
    },
    {
      title: "Actions",
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            onClick={() =>
              navigate(`/projects/${record._id}`)
            }
          >
            View
          </Button>

          <Popconfirm
            title="Delete?"
            onConfirm={() =>
              handleDelete(record._id)
            }
          >
            <Button danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>

      <Title level={2}>Projects</Title>

      <Space style={{ marginBottom: 20 }}>
        <Input
          placeholder="Search..."
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        <Button onClick={() => setOpen(true)}>
          Add
        </Button>
      </Space>

      <Table
        rowKey="_id"
        columns={columns}
        dataSource={filtered}
        loading={loading}
      />

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        onOk={handleAdd}
        title="Add Project"
      >
        <Input
          placeholder="Project Name"
          style={{ marginBottom: 10 }}
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
        />

        <Input.TextArea
          placeholder="Description"
          value={desc}
          onChange={(e) =>
            setDesc(e.target.value)
          }
        />
      </Modal>

    </div>
  );
}