export const PROJECT_CATEGORIES: Record<string, string> = {
  'quadruped-robot': 'Quadruped Robotics',
  'ros2-mobile-robot': 'ROS 2 Systems',
  'esp32-microros-robot': 'Embedded Robotics',
  'tilling-robot': 'Agricultural Robotics',
  'niva': 'Embedded Robotics',
  'warehouse-amr': 'ROS 2 Systems',
};

export const CATEGORY_OPTIONS = [
  'All',
  'Quadruped Robotics',
  'ROS 2 Systems',
  'Embedded Robotics',
  'Agricultural Robotics',
] as const;

export type CategoryOption = (typeof CATEGORY_OPTIONS)[number];

export function getProjectCategory(slug: string): string {
  return PROJECT_CATEGORIES[slug] ?? 'Robotics';
}
