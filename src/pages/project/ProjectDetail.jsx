import { useParams } from "react-router-dom";
import { getProjects, updateProject, getEmployees } from "../../utils/api";
import { Table, Typography, Avatar, Button, Input, Space } from "antd";
import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

const { Title } = Typography;

export default function ProjectDetail() {

  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [employees, setEmployees] = useState([]);

  const [search, setSearch] = useState("");
  const [assignment, setAssignment] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const projects = await getProjects();
      const foundProject = projects.find(p => p._id === id);

      const emps = await getEmployees();

      setProject(foundProject);
      setEmployees(emps);
    };

    fetchData();
  }, [id]);

  if (!project) return <h2>Loading...</h2>;

  const members = project.members ?? [];

  // nhân viên trong project
  const memberEmployees = members.map(member => {

    const emp = employees.find(
      e => e._id === member.employeeId
    );

    return {
      ...emp,
      assignment: member.assignment
    };
  });

  // nhân viên chưa tham gia
  const availableEmployees = employees
    .filter(e =>
      !project.members.some(
        m => m.employeeId === e._id
      )
    )
    .filter(e =>
      e.name?.toLowerCase().includes(search.toLowerCase())
    );

  const exportMembersToExcel = () => {
    const data = memberEmployees.map((m) => ({
      Name: m.name || "",
      Role: m.role || "",
      Assignment: m.assignment || "",
      Email: m.email || ""
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Members");

    XLSX.writeFile(workbook, `${project.name || "project"}-members.xlsx`);
  };

  // ADD MEMBER
  const addMember = async (employeeId) => {

    const updatedMembers = [
      ...(project.members ?? []),
      {
        employeeId,
        assignment
      }
    ];

    const updatedProject = await updateProject(id, {
      ...project,
      members: updatedMembers
    });

    setProject(updatedProject);
    setAssignment("");
  };

  // REMOVE MEMBER
  const removeMember = async (employeeId) => {

    const updatedMembers = (project.members ?? []).filter(
      m => m.employeeId !== employeeId
    );

    const updatedProject = await updateProject(id, {
      ...project,
      members: updatedMembers
    });

    setProject(updatedProject);
  };

  // bảng employee
  const employeeColumns = [

    {
      title: "Avatar",
      render: (_, record) => (
        <Avatar src={record.avatar}>
          {record.name?.charAt(0)}
        </Avatar>
      )
    },

    {
      title: "Name",
      dataIndex: "name"
    },

    {
      title: "Role",
      dataIndex: "role"
    },

    {
      title: "Assignment",
      render: (_, record) => (

        <Space>

          <Input
            placeholder="Assignment"
            style={{ width: 150 }}
            onChange={(e) =>
              setAssignment(e.target.value)
            }
          />

          <Button
            type="primary"
            onClick={() => addMember(record._id)}
          >
            Add
          </Button>

        </Space>

      )
    }

  ];

  // bảng member
  const memberColumns = [

    {
      title: "Avatar",
      render: (_, record) => (
        <Avatar src={record.avatar}>
          {record.name?.charAt(0)}
        </Avatar>
      )
    },

    {
      title: "Name",
      dataIndex: "name"
    },

    {
      title: "Role",
      dataIndex: "role"
    },

    {
      title: "Assignment",
      dataIndex: "assignment"
    },

    {
      title: "Action",
      render: (_, record) => (
        <Button
          danger
          onClick={() => removeMember(record._id)}
        >
          Remove
        </Button>
      )
    }

  ];

  return (

    <div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Title level={2}>{project.name}</Title>
        <Button type="primary" onClick={exportMembersToExcel}>
          Export to Excel
        </Button>
      </div>

      <Input
        placeholder="Search employee..."
        style={{ width: 300, marginBottom: 20 }}
        onChange={(e) => setSearch(e.target.value)}
      />

      <Title level={4}>Available Employees</Title>

      <Table
        rowKey="_id"
        columns={employeeColumns}
        dataSource={availableEmployees}
        pagination={false}
      />

      <br /><br />

      <Title level={4}>Project Members</Title>

      <Table
        rowKey="_id"
        columns={memberColumns}
        dataSource={memberEmployees}
        pagination={false}
      />

    </div>
  );
}