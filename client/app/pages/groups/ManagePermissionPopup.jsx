import React from "react";
import Modal from "antd/lib/modal";
import Button from "antd/lib/button";
import Checkbox from "antd/lib/checkbox";
import Input from "antd/lib/input";
import List from "antd/lib/list";
import { Row, Col } from "antd/lib/grid";

const optionMappings = {
  "List Dashboards": "list_dashboards",
  "View Query": "view_query",
  "List Users": "list_users",
  "Create Dashboard": "create_dashboard",
  "Create Query": "create_query",
  "List Alerts": "list_alerts",
  "Edit Dashboard": "edit_dashboard",
  "Edit Query": "edit_query",
  "View Query": "view_query",
  "List Data Sources": "list_data_sources",
  "View Source": "view_source",
  "Execute Query": "execute_query",
};

class Popup extends React.Component {
  constructor(props) {
    super(props);
    this.state = this.getInitialState(props.dashboard, props.group);
  }

  getInitialState = (dashboard = [], group = {}) => {
    const defaultCheckedItems = Object.keys(optionMappings).reduce((acc, key) => {
      acc[key] = false;
      return acc;
    }, {});

    if (group?.permissions) {
      Object.keys(defaultCheckedItems).forEach((key) => {
        defaultCheckedItems[key] = group.permissions.includes(optionMappings[key]);
      });
    }

    const checkedDashboards = dashboard.reduce((acc, item) => {
      acc[item.name] = group?.dashboard_access?.includes(item.name) || false;
      return acc;
    }, {});

    return {
      checkedItems: defaultCheckedItems,
      checkedDashboards,
      searchQuery: "",
    };
  };

  componentDidUpdate(prevProps) {
    // Reset state when the popup is reopened or when the group/dashboard props change
    if (
      prevProps.visible !== this.props.visible ||
      prevProps.dashboard !== this.props.dashboard ||
      prevProps.group !== this.props.group
    ) {
      this.setState(this.getInitialState(this.props.dashboard, this.props.group));
    }
  }

  handleCheckboxChange = (event) => {
    const { checkedItems } = this.state;
    const { value, checked } = event.target;

    this.setState({
      checkedItems: {
        ...checkedItems,
        [value]: checked,
      },
    });
  };

  handleDashboardCheckboxChange = (event) => {
    const { checkedDashboards } = this.state;
    const { value, checked } = event.target;

    this.setState({
      checkedDashboards: {
        ...checkedDashboards,
        [value]: checked,
      },
    });
  };

  handleSearchChange = (event) => {
    this.setState({ searchQuery: event.target.value });
  };

  handleOk = () => {
    const { onOk } = this.props;
    const selectedPermissions = Object.keys(this.state.checkedItems)
      .filter((key) => this.state.checkedItems[key])
      .map((key) => optionMappings[key]);

    const selectedDashboards = Object.keys(this.state.checkedDashboards).filter(
      (key) => this.state.checkedDashboards[key]
    );

    onOk(selectedPermissions, selectedDashboards, "test");
  };

  handleCancel = () => {
    this.props.onCancel();
  };

  render() {
    const { title, visible, dashboard = [], group } = this.props;
    const { searchQuery, checkedItems, checkedDashboards } = this.state;
    const options = Object.keys(optionMappings);
    const filteredDashboards = dashboard.filter((d) =>
      d?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <Modal title={title} visible={visible} onCancel={this.handleCancel} footer={null}>
        <label style={{ fontWeight: "bold", fontSize: "2rem" }}>
          Selected Role: {group?.name || ""}
        </label>
        <Row gutter={[16, 16]}>
          {options.map((option) => (
            <Col key={option} span={8}>
              <Checkbox
                value={option}
                checked={checkedItems[option]}
                onChange={this.handleCheckboxChange}
              >
                {option}
              </Checkbox>
            </Col>
          ))}
        </Row>

        {group?.name !== "admin" && (
          <>
            <Input
              style={{ marginTop: 16, marginBottom: 16 }}
              placeholder="Search Dashboard"
              onChange={this.handleSearchChange}
              value={searchQuery}
            />

            <List
              bordered
              dataSource={filteredDashboards}
              renderItem={(item) => (
                <List.Item>
                  <Checkbox
                    value={item.name}
                    checked={checkedDashboards[item.name]}
                    onChange={this.handleDashboardCheckboxChange}
                  >
                    {item.name}
                  </Checkbox>
                </List.Item>
              )}
            />
          </>
        )}
        <div style={{ marginTop: 16, textAlign: "right" }}>
          <Button key="cancel" onClick={this.handleCancel} style={{ marginRight: 8 }}>
            Cancel
          </Button>
          <Button key="ok" type="primary" onClick={this.handleOk}>
            Save
          </Button>
        </div>
      </Modal>
    );
  }
}

export default Popup;