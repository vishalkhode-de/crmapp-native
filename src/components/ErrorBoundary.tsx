import { Component, type ReactNode } from 'react';
import { View, Text } from 'react-native';
import { Pressable } from '@/components/ui/Pressable';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <View className="flex-1 bg-onyx items-center justify-center px-8">
          <Text className="font-display text-lg font-bold text-white text-center mb-2">
            Something went wrong
          </Text>
          <Text className="text-white/40 text-sm text-center mb-6">
            The app hit an unexpected error. Your saved data is safe on this device.
          </Text>
          <Pressable onPress={this.reset} className="bg-lime px-6 py-3 rounded-xl">
            <Text className="text-onyx font-semibold text-sm">Try again</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}
