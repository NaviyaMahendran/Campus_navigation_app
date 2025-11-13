import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { postService, Post, LOCATION_OPTIONS } from '../services/postService';
import { useAuth } from '../context/AuthContext';

const PostScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth(); // Get the current user from AuthContext
  const [posts, setPosts] = useState<Post[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    lastSeenNear: ''
  });

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    const data = await postService.getAllPosts();
    setPosts(data);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      lastSeenNear: ''
    });
  };

  const handleAddPost = async () => {
    if (!formData.title || !formData.description || !formData.lastSeenNear) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!user || !user.id || !user.email) {
      Alert.alert('Error', 'User not logged in or user data missing.');
      return;
    }
    
    await postService.addPost({
      title: formData.title,
      description: formData.description,
      lastSeenNear: formData.lastSeenNear,
      user_id: user.id,
      user_email: user.email,
    });
    await loadPosts();
    setShowAddModal(false);
    resetForm();
    Alert.alert('Success', 'Post created successfully!');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const PostItem = ({ post }: { post: Post }) => (
    <View style={styles.postItem}>
      <View style={styles.postHeader}>
        <Text style={styles.postTitle}>{post.title}</Text>
        <Text style={styles.postTime}>{formatDate(post.createdAt)}</Text>
      </View>
      <Text style={styles.postDescription}>{post.description}</Text>
      <View style={styles.postFooter}>
        <Text style={styles.postAuthor}>Posted by: {post.user_email.split('@')[0]}</Text>
        <Text style={styles.postLocation}>📍 Last seen near: {post.lastSeenNear}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Lost & Found</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
            <Text style={styles.addIcon}>+</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Lost & Found Posts</Text>
          <Text style={styles.welcomeSubtitle}>Report lost items or share found items</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Posts ({posts.length})</Text>
          {posts.length === 0 ? (
            <Text style={styles.noPosts}>No posts found. Create your first post!</Text>
          ) : (
            posts.map(post => (
              <PostItem key={post.id} post={post} />
            ))
          )}
        </View>
      </ScrollView>

      {/* Add Post Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Post</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={styles.modalBody}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter post title"
                  value={formData.title}
                  onChangeText={(text) => setFormData({...formData, title: text})}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Description *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe the lost/found item"
                  value={formData.description}
                  onChangeText={(text) => setFormData({...formData, description: text})}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Last Seen Near *</Text>
                <View style={styles.dropdownContainer}>
                  <ScrollView 
                    style={styles.dropdownList}
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled={true}
                  >
                    {LOCATION_OPTIONS.map((location) => (
                      <TouchableOpacity
                        key={location}
                        style={[
                          styles.dropdownItem,
                          formData.lastSeenNear === location && styles.selectedDropdownItem
                        ]}
                        onPress={() => setFormData({...formData, lastSeenNear: location})}
                      >
                        <Text style={[
                          styles.dropdownItemText,
                          formData.lastSeenNear === location && styles.selectedDropdownItemText
                        ]}>
                          {location}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                {formData.lastSeenNear && (
                  <Text style={styles.selectedLocation}>Selected: {formData.lastSeenNear}</Text>
                )}
              </View>

              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleAddPost}
              >
                <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.saveButtonGradient}>
                  <Text style={styles.saveButtonText}>Create Post</Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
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
  },
  backButton: {
    padding: 5,
  },
  backIcon: {
    fontSize: 24,
    color: 'white',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    padding: 5,
  },
  addIcon: {
    fontSize: 24,
    color: 'white',
  },
  content: { flex: 1 },
  welcomeSection: { paddingHorizontal: 15, paddingTop: 20, paddingBottom: 10 },
  welcomeTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  welcomeSubtitle: { fontSize: 16, color: '#666' },
  card: { 
    backgroundColor: 'white', 
    margin: 15, 
    padding: 20, 
    borderRadius: 16, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 8, 
    elevation: 4 
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  noPosts: { 
    textAlign: 'center', 
    color: '#666', 
    fontStyle: 'italic',
    paddingVertical: 20 
  },
  postItem: {
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  postTime: {
    fontSize: 12,
    color: '#666',
    marginLeft: 10,
  },
  postDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postAuthor: {
    fontSize: 12,
    color: '#666',
    marginRight: 10,
    fontWeight: '500',
  },
  postLocation: {
    fontSize: 12,
    color: '#4A90E2',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  closeButton: {
    padding: 5,
  },
  closeIcon: {
    fontSize: 20,
    color: 'white',
  },
  modalBody: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  dropdownContainer: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    maxHeight: 300,
  },
  dropdownList: {
    padding: 8,
    maxHeight: 280,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginBottom: 4,
  },
  selectedDropdownItem: {
    backgroundColor: '#4A90E2',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#333',
  },
  selectedDropdownItemText: {
    color: 'white',
    fontWeight: '600',
  },
  selectedLocation: {
    fontSize: 14,
    color: '#4A90E2',
    marginTop: 8,
    fontWeight: '500',
  },
  saveButton: {
    marginTop: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});

export default PostScreen;
