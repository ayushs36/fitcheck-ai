import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// Build 41 function 5854; lazy native import also permits non-widget development clients.
export function updateDailyLogWidget(completed: number, total: number): boolean {
  if (Platform.OS !== "ios" || !requireOptionalNativeModule("ExpoWidgets")) return false;
  const widget = require("./DailyLogWidget").default as { updateSnapshot(props: object): void };
  widget.updateSnapshot({ completed, total,
    title: completed === total ? "Daily log complete" : "Today's check-in",
    detail: completed === total ? "Nice work. You're all set." : `${total - completed} item${total - completed === 1 ? "" : "s"} left to log.`,
  });
  return true;
}
