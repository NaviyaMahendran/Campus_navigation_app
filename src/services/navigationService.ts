// Temporarily stubbed out to remove native dependencies
import { NavigationRoute, NavigationInstruction, Location } from '../types';
import { calculateDistance, calculateBearing, formatDistance, formatDuration } from '../utils/locationUtils';

class NavigationService {
  // Calculate route between two locations
  calculateRoute(
    startLocation: Location,
    endLocation: Location,
    waypoints: Location[] = [],
    accessibilityMode: boolean = false
  ): NavigationRoute {
    const allWaypoints = [startLocation, ...waypoints, endLocation];
    const instructions: NavigationInstruction[] = [];
    
    let totalDistance = 0;
    let totalDuration = 0;

    // Generate step-by-step instructions
    for (let i = 0; i < allWaypoints.length - 1; i++) {
      const current = allWaypoints[i];
      const next = allWaypoints[i + 1];
      
      const distance = calculateDistance(
        current.latitude,
        current.longitude,
        next.latitude,
        next.longitude
      );
      
      const bearing = calculateBearing(
        current.latitude,
        current.longitude,
        next.latitude,
        next.longitude
      );
      
      const duration = this.calculateWalkingTime(distance);
      
      totalDistance += distance;
      totalDuration += duration;

      const instruction: NavigationInstruction = {
        step: i + 1,
        instruction: this.generateInstruction(bearing, distance, next.name, i === allWaypoints.length - 2),
        distance,
        duration,
        maneuver: this.getManeuverType(bearing),
        location: next,
      };

      instructions.push(instruction);
    }

    return {
      id: `route_${Date.now()}`,
      startLocation,
      endLocation,
      waypoints,
      distance: totalDistance,
      duration: totalDuration,
      accessibility: accessibilityMode,
      instructions,
    };
  }

  // Generate human-readable instruction
  private generateInstruction(
    bearing: number,
    distance: number,
    destinationName: string,
    isFinalStep: boolean
  ): string {
    const direction = this.getDirectionString(bearing);
    const distanceText = formatDistance(distance);
    
    if (isFinalStep) {
      return `Continue ${direction} for ${distanceText} to reach ${destinationName}`;
    }
    
    return `Walk ${direction} for ${distanceText} towards ${destinationName}`;
  }

  // Get direction string from bearing
  private getDirectionString(bearing: number): string {
    const directions = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
    const index = Math.round(bearing / 45) % 8;
    return directions[index];
  }

  // Get maneuver type from bearing
  private getManeuverType(bearing: number): 'turn-left' | 'turn-right' | 'straight' | 'arrive' {
    // This is a simplified version - in a real app, you'd compare with previous bearing
    if (bearing >= 315 || bearing < 45) return 'straight';
    if (bearing >= 45 && bearing < 135) return 'turn-right';
    if (bearing >= 135 && bearing < 225) return 'straight';
    if (bearing >= 225 && bearing < 315) return 'turn-left';
    return 'straight';
  }

  // Calculate walking time (assuming 5 km/h walking speed)
  private calculateWalkingTime(distance: number): number {
    const walkingSpeed = 5; // km/h
    return (distance / walkingSpeed) * 60; // minutes
  }

  // Calculate route with accessibility considerations
  calculateAccessibleRoute(
    startLocation: Location,
    endLocation: Location,
    waypoints: Location[] = []
  ): NavigationRoute {
    // Filter waypoints to only include accessible locations
    const accessibleWaypoints = waypoints.filter(waypoint => waypoint.accessibility !== false);
    
    return this.calculateRoute(startLocation, endLocation, accessibleWaypoints, true);
  }

  // Calculate multiple route options
  calculateRouteOptions(
    startLocation: Location,
    endLocation: Location,
    waypoints: Location[] = []
  ): NavigationRoute[] {
    const routes: NavigationRoute[] = [];

    // Fastest route (fewest waypoints)
    const fastestRoute = this.calculateRoute(startLocation, endLocation, [], false);
    routes.push(fastestRoute);

    // Shortest route (through accessible waypoints)
    const accessibleRoute = this.calculateAccessibleRoute(startLocation, endLocation, waypoints);
    routes.push(accessibleRoute);

    // Scenic route (through more waypoints)
    if (waypoints.length > 0) {
      const scenicRoute = this.calculateRoute(startLocation, endLocation, waypoints, false);
      routes.push(scenicRoute);
    }

    return routes.sort((a, b) => a.duration - b.duration);
  }

  // Get current instruction based on user location
  getCurrentInstruction(
    route: NavigationRoute,
    userLatitude: number,
    userLongitude: number
  ): NavigationInstruction | null {
    if (route.instructions.length === 0) {
      return null;
    }

    // Find the closest instruction based on user location
    let closestInstruction = route.instructions[0];
    let minDistance = Infinity;

    for (const instruction of route.instructions) {
      if (instruction.location) {
        const distance = calculateDistance(
          userLatitude,
          userLongitude,
          instruction.location.latitude,
          instruction.location.longitude
        );

        if (distance < minDistance) {
          minDistance = distance;
          closestInstruction = instruction;
        }
      }
    }

    return closestInstruction;
  }

  // Check if user has reached a waypoint
  hasReachedWaypoint(
    waypoint: Location,
    userLatitude: number,
    userLongitude: number,
    thresholdMeters: number = 50
  ): boolean {
    const distance = calculateDistance(
      userLatitude,
      userLongitude,
      waypoint.latitude,
      waypoint.longitude
    );

    return distance <= thresholdMeters / 1000; // Convert to kilometers
  }

  // Get estimated arrival time
  getEstimatedArrivalTime(route: NavigationRoute): Date {
    const now = new Date();
    const arrivalTime = new Date(now.getTime() + route.duration * 60 * 1000);
    return arrivalTime;
  }

  // Format route summary
  formatRouteSummary(route: NavigationRoute): {
    distance: string;
    duration: string;
    arrivalTime: string;
  } {
    const distance = formatDistance(route.distance);
    const duration = formatDuration(route.duration);
    const arrivalTime = this.getEstimatedArrivalTime(route).toLocaleTimeString();

    return {
      distance,
      duration,
      arrivalTime,
    };
  }

  // Check if route is accessible
  isRouteAccessible(route: NavigationRoute): boolean {
    const allLocations = [route.startLocation, ...route.waypoints, route.endLocation];
    return allLocations.every(location => location.accessibility !== false);
  }

  // Get route warnings (e.g., stairs, construction)
  getRouteWarnings(route: NavigationRoute): string[] {
    const warnings: string[] = [];

    // Check for accessibility issues
    if (!this.isRouteAccessible(route)) {
      warnings.push('Route may not be fully accessible');
    }

    // Check for long distances
    if (route.distance > 2) {
      warnings.push('Long walking distance - consider alternative transportation');
    }

    // Check for estimated duration
    if (route.duration > 30) {
      warnings.push('Estimated walking time is over 30 minutes');
    }

    return warnings;
  }

  // Recalculate route if user goes off course
  recalculateRoute(
    currentRoute: NavigationRoute,
    userLatitude: number,
    userLongitude: number,
    thresholdMeters: number = 100
  ): NavigationRoute | null {
    // Check if user is too far from the route
    const routeLocations = [currentRoute.startLocation, ...currentRoute.waypoints, currentRoute.endLocation];
    
    let isOnRoute = false;
    for (const location of routeLocations) {
      const distance = calculateDistance(
        userLatitude,
        userLongitude,
        location.latitude,
        location.longitude
      );

      if (distance <= thresholdMeters / 1000) {
        isOnRoute = true;
        break;
      }
    }

    if (!isOnRoute) {
      // Create a new route from current location to destination
      const currentLocation: Location = {
        id: 'current_location',
        name: 'Current Location',
        type: 'facility',
        latitude: userLatitude,
        longitude: userLongitude,
        tags: ['current'],
      };

      return this.calculateRoute(
        currentLocation,
        currentRoute.endLocation,
        currentRoute.waypoints,
        currentRoute.accessibility
      );
    }

    return null; // No recalculation needed
  }
}

// Export singleton instance
export const navigationService = new NavigationService();
