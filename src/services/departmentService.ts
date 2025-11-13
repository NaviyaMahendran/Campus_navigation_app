import { DEPARTMENT_CONFIG } from '../config/departmentConfig';

export interface StaffMember {
  id: string;
  name: string;
  position: string;
  email: string;
  phone?: string;
  office?: string;
  department: string;
  specialization?: string;
  imageUrl?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  building: string;
  floor: string;
  headOfDepartment: string;
  contactEmail: string;
  contactPhone: string;
  services: string[];
  staff: StaffMember[];
}

class DepartmentService {
  private departments: Department[] = DEPARTMENT_CONFIG;

  getAllDepartments(): Department[] {
    return [...this.departments];
  }

  getDepartmentById(id: string): Department | null {
    return this.departments.find(dept => dept.id === id) || null;
  }

  getDepartmentByCode(code: string): Department | null {
    return this.departments.find(dept => dept.code === code) || null;
  }

  searchDepartments(query: string): Department[] {
    const lowerQuery = query.toLowerCase();
    return this.departments.filter(dept =>
      dept.name.toLowerCase().includes(lowerQuery) ||
      dept.code.toLowerCase().includes(lowerQuery) ||
      dept.description.toLowerCase().includes(lowerQuery) ||
      dept.building.toLowerCase().includes(lowerQuery) ||
      dept.services.some(service => service.toLowerCase().includes(lowerQuery))
    );
  }

  searchStaff(query: string): StaffMember[] {
    const lowerQuery = query.toLowerCase();
    const allStaff = this.departments.flatMap(dept => dept.staff);
    
    return allStaff.filter(staff =>
      staff.name.toLowerCase().includes(lowerQuery) ||
      staff.position.toLowerCase().includes(lowerQuery) ||
      staff.department.toLowerCase().includes(lowerQuery) ||
      staff.specialization?.toLowerCase().includes(lowerQuery) ||
      staff.office?.toLowerCase().includes(lowerQuery)
    );
  }

  getStaffByDepartment(departmentId: string): StaffMember[] {
    const dept = this.departments.find(d => d.id === departmentId);
    return dept ? [...dept.staff] : [];
  }

  addDepartment(department: Omit<Department, 'id'>): Department {
    const newDepartment: Department = {
      ...department,
      id: Date.now().toString()
    };
    this.departments.push(newDepartment);
    return newDepartment;
  }

  updateDepartment(id: string, updates: Partial<Department>): Department | null {
    const index = this.departments.findIndex(dept => dept.id === id);
    if (index !== -1) {
      this.departments[index] = { ...this.departments[index], ...updates };
      return this.departments[index];
    }
    return null;
  }

  removeDepartment(id: string): boolean {
    const index = this.departments.findIndex(dept => dept.id === id);
    if (index !== -1) {
      this.departments.splice(index, 1);
      return true;
    }
    return false;
  }

  addStaffToDepartment(departmentId: string, staff: Omit<StaffMember, 'id'>): StaffMember | null {
    const dept = this.departments.find(d => d.id === departmentId);
    if (dept) {
      const newStaff: StaffMember = {
        ...staff,
        id: Date.now().toString()
      };
      dept.staff.push(newStaff);
      return newStaff;
    }
    return null;
  }

  updateStaff(staffId: string, updates: Partial<StaffMember>): StaffMember | null {
    for (const dept of this.departments) {
      const staffIndex = dept.staff.findIndex(s => s.id === staffId);
      if (staffIndex !== -1) {
        dept.staff[staffIndex] = { ...dept.staff[staffIndex], ...updates };
        return dept.staff[staffIndex];
      }
    }
    return null;
  }

  removeStaff(staffId: string): boolean {
    for (const dept of this.departments) {
      const staffIndex = dept.staff.findIndex(s => s.id === staffId);
      if (staffIndex !== -1) {
        dept.staff.splice(staffIndex, 1);
        return true;
      }
    }
    return false;
  }

  // Get departments by building
  getDepartmentsByBuilding(building: string): Department[] {
    return this.departments.filter(dept => dept.building === building);
  }

  // Get all staff members
  getAllStaff(): StaffMember[] {
    return this.departments.flatMap(dept => dept.staff);
  }

  // Get staff by position
  getStaffByPosition(position: string): StaffMember[] {
    return this.getAllStaff().filter(staff => staff.position === position);
  }
}

export const departmentService = new DepartmentService();
