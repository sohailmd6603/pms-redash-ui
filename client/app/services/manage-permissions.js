import { axios } from "@/services/axios";

const ManagePermissions = {
  create: (data) => axios.post(`api/group_permissions`, data)
};

export default ManagePermissions;
