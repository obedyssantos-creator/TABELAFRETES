import { Tabs } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { Calculator, Truck, Coins, Settings } from 'lucide-react-native';

export default function TabLayout() {
  const { colors, theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#F0F4C3',
        tabBarStyle: { 
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Tabs.Screen
        name="calculator"
        options={{
          title: 'Calculadora',
          tabBarIcon: ({ color, size }) => <Calculator size={size} color={color} />,
          tabBarLabel: 'Cálculo',
        }}
      />
      <Tabs.Screen
        name="freights"
        options={{
          title: 'Tabela Fretes',
          tabBarIcon: ({ color, size }) => <Truck size={size} color={color} />,
          tabBarLabel: 'Fretes',
        }}
      />
      <Tabs.Screen
        name="tolls"
        options={{
          title: 'Pedágios',
          tabBarIcon: ({ color, size }) => <Coins size={size} color={color} />,
          tabBarLabel: 'Pedágios',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Configurações',
          tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
          tabBarLabel: 'Ajustes',
        }}
      />
    </Tabs>
  );
}
