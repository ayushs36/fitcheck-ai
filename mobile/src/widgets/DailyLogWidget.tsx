// Layout reconstructed from the verbatim embedded build-41 widget function.
import { HStack, Text, VStack } from "@expo/ui/swift-ui";
import { background, cornerRadius, font, foregroundStyle, frame, padding } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

export type DailyLogWidgetProps = { completed?: number; total?: number; title?: string; detail?: string };
export function DailyLogWidgetLayout(props: DailyLogWidgetProps, environment: WidgetEnvironment) {
  "widget";
  const completed = props?.completed ?? 0;
  const total = props?.total ?? 4;
  const title = props?.title ?? "Today's check-in";
  const detail = props?.detail ?? "Open FitCheck Coach to log your day.";
  const isComplete = completed >= total;
  const accent = isComplete ? "#078A78" : "#1769A8";
  if (environment.widgetFamily === "systemSmall") {
    return <VStack alignment="leading" spacing={8} modifiers={[padding({ all: 14 }), background("#FFFFFF"), cornerRadius(18)]}>
      <Text modifiers={[font({ weight: "bold", size: 13 }), foregroundStyle("#1769A8")]}>FITCHECK</Text>
      <Text modifiers={[font({ weight: "bold", size: 28 }), foregroundStyle("#102A4C")]}>{completed}/{total}</Text>
      <Text modifiers={[font({ size: 13 }), foregroundStyle("#5F738B")]}>{isComplete ? "Daily log complete" : "Today's log"}</Text>
    </VStack>;
  }
  return <VStack alignment="leading" spacing={10} modifiers={[padding({ all: 16 }), background("#FFFFFF"), cornerRadius(18)]}>
    <HStack spacing={10}>
      <VStack alignment="leading" spacing={3} modifiers={[frame({ maxWidth: 220 })]}>
        <Text modifiers={[font({ weight: "bold", size: 13 }), foregroundStyle("#1769A8")]}>FITCHECK COACH</Text>
        <Text modifiers={[font({ weight: "bold", size: 20 }), foregroundStyle("#102A4C")]}>{title}</Text>
      </VStack>
      <Text modifiers={[font({ weight: "bold", size: 20 }), foregroundStyle(accent)]}>{completed}/{total}</Text>
    </HStack>
    <Text modifiers={[font({ size: 14 }), foregroundStyle("#5F738B")]}>{detail}</Text>
  </VStack>;
}
export default createWidget("DailyLogWidget", DailyLogWidgetLayout);
