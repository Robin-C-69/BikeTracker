// components/common/MaskedView.tsx
import RNMaskedView from "@react-native-masked-view/masked-view";
import type { ComponentType, ReactElement, ReactNode } from "react";
import type { ViewProps } from "react-native";

type MaskedViewProps = ViewProps & {
  maskElement: ReactElement;
  children?: ReactNode;
};

export const MaskedView =
  RNMaskedView as unknown as ComponentType<MaskedViewProps>;
