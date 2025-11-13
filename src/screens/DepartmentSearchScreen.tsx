import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Modal, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { departmentService, Department, StaffMember } from '../services/departmentService';

type SearchTab = 'departments' | 'staff' | 'services';

const DepartmentSearchScreen: React.FC = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('departments');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [filteredDepartments, setFilteredDepartments] = useState<Department[]>([]);
  const [filteredStaff, setFilteredStaff] = useState<StaffMember[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [selectedStaffMember, setSelectedStaffMember] = useState<StaffMember | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (departments && staff && Array.isArray(departments) && Array.isArray(staff)) {
      filterData();
    }
  }, [searchQuery, activeTab, departments, staff]);

  const loadData = () => {
    const deptData = departmentService.getAllDepartments();
    const staffData = departmentService.getAllStaff();
    
    if (deptData && Array.isArray(deptData)) {
      setDepartments(deptData);
    } else {
      setDepartments([]);
    }
    
    if (staffData && Array.isArray(staffData)) {
      setStaff(staffData);
    } else {
      setStaff([]);
    }
  };

  const filterData = () => {
    if (!searchQuery || typeof searchQuery !== 'string' || !searchQuery.trim()) {
      setFilteredDepartments(departments || []);
      setFilteredStaff(staff || []);
    } else {
      if (activeTab === 'departments') {
        setFilteredDepartments(departmentService.searchDepartments(searchQuery));
      } else if (activeTab === 'staff') {
        setFilteredStaff(departmentService.searchStaff(searchQuery));
      } else {
        // Services search - search in departments for services
        const deptResults = departmentService.searchDepartments(searchQuery);
        setFilteredDepartments(deptResults);
      }
    }
  };

  const handleDepartmentPress = (department: Department) => {
    if (department && typeof department === 'object') {
      setSelectedDepartment(department);
    }
  };

  const handleStaffPress = (staffMember: StaffMember) => {
    if (!staffMember || typeof staffMember !== 'object') {
      return;
    }
    
    setSelectedStaffMember(staffMember);
  };

  const handleCallStaff = (phone: string) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    } else {
      Alert.alert('No Phone Number', 'This staff member does not have a phone number available.');
    }
  };

  const handleEmailStaff = (email: string) => {
    if (email) {
      Linking.openURL(`mailto:${email}`);
    } else {
      Alert.alert('No Email Address', 'This staff member does not have an email address available.');
    }
  };

  const TabButton = ({ title, isActive, onPress }: { title: string; isActive: boolean; onPress: () => void }) => {
    if (!title || typeof title !== 'string' || typeof isActive !== 'boolean' || typeof onPress !== 'function') {
      return null;
    }
    
    return (
      <TouchableOpacity 
        style={[styles.tabButton, isActive && styles.activeTabButton]} 
        onPress={onPress}
      >
        <Text style={[styles.tabButtonText, isActive && styles.activeTabButtonText]}>{title}</Text>
      </TouchableOpacity>
    );
  };

  const DepartmentItem = ({ department }: { department: Department }) => {
    // Safety check to ensure department properties exist
    if (!department || !department.services || !department.staff || !Array.isArray(department.services) || !Array.isArray(department.staff)) {
      return null;
    }
    
    return (
      <TouchableOpacity 
        style={styles.departmentItem} 
        onPress={() => handleDepartmentPress(department)}
      >
        <View style={styles.departmentContent}>
          <View style={styles.departmentHeader}>
            <Text style={styles.departmentName}>{department.name || 'Unknown Department'}</Text>
            <Text style={styles.departmentCode}>{department.code || 'N/A'}</Text>
          </View>
          <Text style={styles.departmentDescription}>{department.description || 'No description available'}</Text>
          <View style={styles.departmentMeta}>
            <Text style={styles.departmentBuilding}>📍 {department.building || 'Unknown'} • {department.floor || 'Unknown'}</Text>
            <Text style={styles.departmentHead}>👤 {department.headOfDepartment || 'Unknown'}</Text>
          </View>
          <View style={styles.servicesContainer}>
            <Text style={styles.servicesTitle}>Services:</Text>
            <View style={styles.servicesList}>
              {department.services && department.services.slice(0, 3).map((service, index) => (
                <Text key={index} style={styles.serviceItem}>• {service}</Text>
              ))}
              {department.services && department.services.length > 3 && (
                <Text style={styles.moreServices}>+{(department.services.length - 3).toString()} more</Text>
              )}
            </View>
          </View>
          <Text style={styles.staffCount}>👥 {(department.staff ? department.staff.length : 0).toString()} staff members</Text>
        </View>
        <View style={styles.departmentArrow}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const StaffItem = ({ staffMember }: { staffMember: StaffMember }) => {
    // Safety check to ensure staff member properties exist
    if (!staffMember || typeof staffMember !== 'object') {
      return null;
    }
    
    return (
      <TouchableOpacity 
        style={styles.staffItem} 
        onPress={() => handleStaffPress(staffMember)}
      >
        <View style={styles.staffContent}>
          <View style={styles.staffHeader}>
            <Text style={styles.staffName}>{staffMember.name || 'Unknown Staff'}</Text>
            <Text style={styles.staffPosition}>{staffMember.position || 'Unknown Position'}</Text>
          </View>
          <Text style={styles.staffDepartment}>🏢 {staffMember.department || 'Unknown Department'}</Text>
          {staffMember.specialization && (
            <Text style={styles.staffSpecialization}>📚 {staffMember.specialization}</Text>
          )}
          <View style={styles.staffContact}>
            <Text style={styles.staffEmail}>📧 {staffMember.email || 'No email'}</Text>
            {staffMember.phone && (
              <Text style={styles.staffPhone}>📞 {staffMember.phone}</Text>
            )}
            {staffMember.office && (
              <Text style={styles.staffOffice}>🏠 {staffMember.office}</Text>
            )}
          </View>
        </View>
        <View style={styles.staffArrow}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const getTabTitle = () => {
    if (!activeTab || typeof activeTab !== 'string') {
      return 'Search';
    }
    
    switch (activeTab) {
      case 'departments': return 'Departments & Services';
      case 'staff': return 'Faculty & Staff';
      case 'services': return 'Available Services';
      default: return 'Search';
    }
  };

  const getTabSubtitle = () => {
    if (!activeTab || typeof activeTab !== 'string') {
      return '';
    }
    
    switch (activeTab) {
      case 'departments': return 'Find academic departments and their services';
      case 'staff': return 'Search for faculty and staff members';
      case 'services': return 'Discover available student services';
      default: return '';
    }
  };

  const renderContent = () => {
    // Safety check to ensure data is loaded
    if (!departments || !staff || !Array.isArray(departments) || !Array.isArray(staff)) {
      return (
        <View style={styles.contentSection}>
          <Text style={styles.noResults}>Loading...</Text>
        </View>
      );
    }

    if (activeTab === 'departments') {
      return (
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>
            Departments ({filteredDepartments ? filteredDepartments.length : 0})
          </Text>
          {(!filteredDepartments || filteredDepartments.length === 0) ? (
            <Text style={styles.noResults}>
              {(searchQuery && typeof searchQuery === 'string') ? 'No departments match your search.' : 'No departments available.'}
            </Text>
          ) : (
            filteredDepartments.map(department => (
              <DepartmentItem key={department.id} department={department} />
            ))
          )}
        </View>
      );
    } else if (activeTab === 'staff') {
      return (
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>
            Staff Members ({filteredStaff ? filteredStaff.length : 0})
          </Text>
          {(!filteredStaff || filteredStaff.length === 0) ? (
            <Text style={styles.noResults}>
              {(searchQuery && typeof searchQuery === 'string') ? 'No staff members match your search.' : 'No staff members available.'}
            </Text>
          ) : (
            filteredStaff.map(staffMember => (
              <StaffItem key={staffMember.id} staffMember={staffMember} />
            ))
          )}
        </View>
      );
    } else {
      // Services tab - show departments with their services
      return (
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>
            Services by Department ({filteredDepartments ? filteredDepartments.length : 0})
          </Text>
          {(!filteredDepartments || filteredDepartments.length === 0) ? (
            <Text style={styles.noResults}>
              {(searchQuery && typeof searchQuery === 'string') ? 'No services match your search.' : 'No services available.'}
            </Text>
          ) : (
            filteredDepartments.map(department => (
              <View key={department.id} style={styles.serviceDepartmentItem}>
                <Text style={styles.serviceDepartmentName}>{department.name || 'Unknown Department'}</Text>
                <View style={styles.servicesGrid}>
                  {department.services && department.services.map((service, index) => (
                    <View key={index} style={styles.serviceTag}>
                      <Text style={styles.serviceTagText}>{service}</Text>
                    </View>
                  ))}
                </View>
                <Text style={styles.serviceDepartmentContact}>
                  Contact: {department.contactEmail || 'No email'} | {department.contactPhone || 'No phone'}
                </Text>
              </View>
            ))
          )}
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => {
            if (navigation && typeof navigation.goBack === 'function') {
              navigation.goBack();
            }
          }}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Department Search</Text>
          <View style={styles.headerSpacer} />
        </View>
        
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search departments, staff, or services..."
              placeholderTextColor="#999"
              value={searchQuery || ''}
              onChangeText={(text) => {
                if (typeof text === 'string' && typeof setSearchQuery === 'function') {
                  setSearchQuery(text);
                }
              }}
              returnKeyType="search"
            />
            {searchQuery && typeof searchQuery === 'string' && searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  if (typeof setSearchQuery === 'function') {
                    setSearchQuery('');
                  }
                }}
                style={styles.clearButton}
              >
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TabButton 
          title="Departments" 
          isActive={activeTab === 'departments'} 
          onPress={() => {
            if (typeof setActiveTab === 'function') {
              setActiveTab('departments' as SearchTab);
            }
          }} 
        />
        <TabButton 
          title="Staff" 
          isActive={activeTab === 'staff'} 
          onPress={() => {
            if (typeof setActiveTab === 'function') {
              setActiveTab('staff' as SearchTab);
            }
          }} 
        />
        <TabButton 
          title="Services" 
          isActive={activeTab === 'services'} 
          onPress={() => {
            if (typeof setActiveTab === 'function') {
              setActiveTab('services' as SearchTab);
            }
          }} 
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>{getTabTitle()}</Text>
          <Text style={styles.welcomeSubtitle}>{getTabSubtitle()}</Text>
        </View>

        {renderContent()}
      </ScrollView>

      {/* Selected Department Modal */}
      {selectedDepartment && typeof selectedDepartment === 'object' && (
        <View style={styles.selectedDepartmentCard}>
          <View style={styles.selectedDepartmentHeader}>
            <Text style={styles.selectedDepartmentTitle}>{selectedDepartment.name || 'Unknown Department'}</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => {
                if (typeof setSelectedDepartment === 'function') {
                  setSelectedDepartment(null);
                }
              }}
            >
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.selectedDepartmentDescription}>{selectedDepartment.description || 'No description available'}</Text>
          
          <View style={styles.selectedDepartmentMeta}>
            <Text style={styles.selectedDepartmentBuilding}>
              🏢 {selectedDepartment.building || 'Unknown'} • {selectedDepartment.floor || 'Unknown'}
            </Text>
            <Text style={styles.selectedDepartmentHead}>
              👤 Head: {selectedDepartment.headOfDepartment || 'Unknown'}
            </Text>
            <Text style={styles.selectedDepartmentContact}>
              📧 {selectedDepartment.contactEmail || 'No email'}
            </Text>
            <Text style={styles.selectedDepartmentPhone}>
              📞 {selectedDepartment.contactPhone || 'No phone'}
            </Text>
          </View>

          <View style={styles.selectedDepartmentServices}>
            <Text style={styles.selectedDepartmentServicesTitle}>Available Services:</Text>
            {selectedDepartment.services && selectedDepartment.services.map((service, index) => (
              <Text key={index} style={styles.selectedDepartmentServiceItem}>• {service}</Text>
            ))}
          </View>

          <View style={styles.selectedDepartmentStaff}>
            <Text style={styles.selectedDepartmentStaffTitle}>Staff Members:</Text>
            {selectedDepartment.staff && selectedDepartment.staff.map((staffMember) => (
              <TouchableOpacity 
                key={staffMember.id}
                style={styles.staffMemberItem}
                onPress={() => {
                  if (typeof setSelectedDepartment === 'function') {
                    setSelectedDepartment(null);
                  }
                  if (staffMember && typeof staffMember === 'object') {
                    handleStaffPress(staffMember);
                  }
                }}
              >
                <Text style={styles.staffMemberName}>{staffMember.name || 'Unknown Staff'}</Text>
                <Text style={styles.staffMemberPosition}>{staffMember.position || 'Unknown Position'}</Text>
                {staffMember.office && (
                  <Text style={styles.staffMemberOffice}>Office: {staffMember.office}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Staff Member Details Modal */}
      <Modal
        visible={selectedStaffMember !== null}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedStaffMember(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedStaffMember && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedStaffMember.name || 'Unknown Staff'}</Text>
                  <TouchableOpacity 
                    style={styles.modalCloseButton}
                    onPress={() => setSelectedStaffMember(null)}
                  >
                    <Text style={styles.modalCloseIcon}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView 
                  style={styles.modalScrollView}
                  contentContainerStyle={styles.modalScrollContent}
                  showsVerticalScrollIndicator={true}
                >
                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Position</Text>
                    <Text style={styles.modalValue}>{selectedStaffMember.position || 'Unknown'}</Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Department</Text>
                    <Text style={styles.modalValue}>{selectedStaffMember.department || 'Unknown'}</Text>
                  </View>

                  {selectedStaffMember.specialization && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalLabel}>Specialization</Text>
                      <Text style={styles.modalValue}>{selectedStaffMember.specialization}</Text>
                    </View>
                  )}

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Email</Text>
                    <Text style={styles.modalValue}>{selectedStaffMember.email || 'No email'}</Text>
                  </View>

                  {selectedStaffMember.phone && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalLabel}>Phone</Text>
                      <Text style={styles.modalValue}>{selectedStaffMember.phone}</Text>
                    </View>
                  )}

                  {selectedStaffMember.office && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalLabel}>Office</Text>
                      <Text style={styles.modalValue}>{selectedStaffMember.office}</Text>
                    </View>
                  )}
                </ScrollView>

                <View style={styles.modalActions}>
                  {selectedStaffMember.phone && (
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.callButton]}
                      onPress={() => handleCallStaff(selectedStaffMember.phone || '')}
                    >
                      <Text style={styles.actionButtonText}>📞 Call</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.emailButton]}
                    onPress={() => handleEmailStaff(selectedStaffMember.email || '')}
                  >
                    <Text style={styles.actionButtonText}>📧 Email</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 15,
    paddingHorizontal: 15,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  backButton: {
    padding: 5,
  },
  backIcon: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 34,
  },
  searchContainer: {
    marginTop: 5,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  searchIcon: {
    marginRight: 10,
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    marginLeft: 10,
    padding: 2,
  },
  clearIcon: {
    fontSize: 16,
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: '#4A90E2',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabButtonText: {
    color: 'white',
  },
  content: { flex: 1 },
  welcomeSection: { 
    paddingHorizontal: 15, 
    paddingTop: 20, 
    paddingBottom: 10,
    backgroundColor: 'white',
    marginBottom: 10,
  },
  welcomeTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  welcomeSubtitle: { fontSize: 16, color: '#666' },
  contentSection: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  departmentItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  departmentContent: {
    flex: 1,
  },
  departmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  departmentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  departmentCode: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
    backgroundColor: '#f0f8ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  departmentDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  departmentMeta: {
    marginBottom: 12,
  },
  departmentBuilding: {
    fontSize: 13,
    color: '#4A90E2',
    marginBottom: 4,
  },
  departmentHead: {
    fontSize: 13,
    color: '#666',
  },
  servicesContainer: {
    marginBottom: 12,
  },
  servicesTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  servicesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  serviceItem: {
    fontSize: 12,
    color: '#666',
    marginRight: 12,
    marginBottom: 4,
  },
  moreServices: {
    fontSize: 12,
    color: '#4A90E2',
    fontStyle: 'italic',
  },
  staffCount: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
  },
  departmentArrow: {
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 18,
    color: '#ccc',
  },
  staffItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  staffContent: {
    flex: 1,
  },
  staffHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  staffName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  staffPosition: {
    fontSize: 12,
    color: '#4A90E2',
    backgroundColor: '#f0f8ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  staffDepartment: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  staffSpecialization: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  staffContact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  staffEmail: {
    fontSize: 12,
    color: '#888',
    marginRight: 12,
    marginBottom: 4,
  },
  staffPhone: {
    fontSize: 12,
    color: '#888',
    marginRight: 12,
    marginBottom: 4,
  },
  staffOffice: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  staffArrow: {
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceDepartmentItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceDepartmentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  serviceTag: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  serviceTagText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
  serviceDepartmentContact: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  noResults: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    paddingVertical: 40,
  },
  selectedDepartmentCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    maxHeight: 0.7,
  },
  selectedDepartmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  selectedDepartmentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    padding: 5,
  },
  closeIcon: {
    fontSize: 18,
    color: '#666',
  },
  selectedDepartmentDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  selectedDepartmentMeta: {
    marginBottom: 15,
  },
  selectedDepartmentBuilding: {
    fontSize: 13,
    color: '#4A90E2',
    marginBottom: 6,
  },
  selectedDepartmentHead: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  selectedDepartmentContact: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  selectedDepartmentPhone: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  selectedDepartmentServices: {
    marginBottom: 15,
  },
  selectedDepartmentServicesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  selectedDepartmentServiceItem: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  selectedDepartmentStaff: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 15,
  },
  selectedDepartmentStaffTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  staffMemberItem: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  staffMemberName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  staffMemberPosition: {
    fontSize: 12,
    color: '#4A90E2',
    marginBottom: 4,
  },
  staffMemberOffice: {
    fontSize: 12,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '85%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
    flexDirection: 'column',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  modalCloseButton: {
    padding: 5,
  },
  modalCloseIcon: {
    fontSize: 24,
    color: '#666',
  },
  modalScrollView: {
    flex: 1,
  },
  modalScrollContent: {
    padding: 20,
    paddingBottom: 20,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  modalValue: {
    fontSize: 16,
    color: '#333',
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callButton: {
    backgroundColor: '#4A90E2',
  },
  emailButton: {
    backgroundColor: '#28a745',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DepartmentSearchScreen;
