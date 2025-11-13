import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Location, Building } from '../types';
import { formatDistance, openInMaps } from '../utils/locationUtils';

interface LocationCardProps {
  location: Location | Building;
  onPress?: () => void;
  showDistance?: boolean;
  userLatitude?: number;
  userLongitude?: number;
  showAccessibility?: boolean;
}

const LocationCard: React.FC<LocationCardProps> = ({
  location,
  onPress,
  showDistance = false,
  userLatitude,
  userLongitude,
  showAccessibility = true,
}) => {
  const getLocationIcon = () => {
    // Check if it's a Location type
    if ('type' in location) {
      switch (location.type) {
        case 'building':
          return 'business';
        case 'room':
          return 'home';
        case 'facility':
          return 'location';
        case 'event':
          return 'calendar';
        default:
          return 'location';
      }
    }
    // Default for Building type
    return 'business';
  };

  const getAccessibilityIcon = () => {
    if ('accessibility' in location) {
      return location.accessibility ? 'checkmark-circle' : 'close-circle';
    }
    return 'help-circle';
  };

  const getAccessibilityColor = () => {
    if ('accessibility' in location) {
      return location.accessibility ? '#4CAF50' : '#F44336';
    }
    return '#FF9800';
  };

  const calculateDistance = () => {
    if (!userLatitude || !userLongitude) return null;
    
    const distance = Math.sqrt(
      Math.pow(location.latitude - userLatitude, 2) +
      Math.pow(location.longitude - userLongitude, 2)
    ) * 111; // Rough conversion to km
    
    return formatDistance(distance);
  };

  const distance = calculateDistance();

  // Get the type text safely
  const getTypeText = () => {
    if ('type' in location) {
      return location.type.charAt(0).toUpperCase() + location.type.slice(1);
    }
    return 'Building';
  };

  // Get tags safely
  const getTags = () => {
    if ('tags' in location) {
      return location.tags;
    }
    return [];
  };

  const tags = getTags();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        {location.image ? (
          <Image source={{ uri: location.image }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            
          </View>
        )}
        {showAccessibility && 'accessibility' in location && (
          <View style={styles.accessibilityBadge}>
            
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {location.name}
          </Text>
          <TouchableOpacity
            onPress={() => openInMaps(location.latitude, location.longitude, location.name)}
            style={styles.navButton}
            accessibilityLabel={`Navigate to ${location.name}`}
          >
            <Text style={styles.navIcon}>➡️</Text>
          </TouchableOpacity>
          {showDistance && distance && (
            <Text style={styles.distance}>{distance}</Text>
          )}
        </View>

        {location.description && (
          <Text style={styles.description} numberOfLines={2}>
            {location.description}
          </Text>
        )}

        {tags && tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {tags.slice(0, 3).map((tag: string, index: number) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {tags.length > 3 && (
              <Text style={styles.moreTags}>+{tags.length - 3}</Text>
            )}
          </View>
        )}

        <View style={styles.footer}>
          <View style={styles.typeContainer}>
            
            <Text style={styles.typeText}>
              {getTypeText()}
            </Text>
          </View>
          
          
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginHorizontal: 15,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    flexDirection: 'row',
    overflow: 'hidden',
    width: '100%', // Use percentage instead of Dimensions
  },
  imageContainer: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accessibilityBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  navButton: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  navIcon: {
    fontSize: 16,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  distance: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  tag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 11,
    color: '#1976D2',
    fontWeight: '500',
  },
  moreTags: {
    fontSize: 11,
    color: '#666',
    alignSelf: 'center',
    marginLeft: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
});

export default LocationCard;
