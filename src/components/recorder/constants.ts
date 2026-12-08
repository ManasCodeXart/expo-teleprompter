import { verticalScale } from "@/constants/scaling";

export const TRIGGER_SIZE = Math.ceil(verticalScale(44));
export const TRIGGER_TOP_OFFSET = verticalScale(3);

export const PILL_HEIGHT = Math.ceil(verticalScale(88));
export const PILL_RADIUS = PILL_HEIGHT / 2;
export const PILL_SIDE_MARGIN = verticalScale(34);
export const PILL_PADDING_HORIZONTAL = verticalScale(18);

export const COPY_BUTTON_SIZE = verticalScale(52);
export const COPY_BUTTON_RADIUS = verticalScale(28);
export const COPY_ICON_SIZE = verticalScale(22);
export const COPY_SHEET_SIZE = verticalScale(14);
export const COPY_SHEET_RADIUS = verticalScale(4);
export const COPY_SHEET_BORDER = verticalScale(2);

export const RECORD_BUTTON_SIZE = verticalScale(52);
export const RECORD_DOT_SIZE = verticalScale(10);

export const STAGGER_RISE = verticalScale(7);

export const ENTRANCE_HANDOFF_AT = 0.62;
export const TRIGGER_SCALE_FROM = 0.8;

export const CONTENT_SCALE_FROM = 0.94;

export const COPY_STAGGER_WINDOW = [0.3, 0.78] as const;
export const RECORD_STAGGER_WINDOW = [0.55, 1] as const;

export const COLORS = {
  pillBackground: "#000000",
  copyButtonBackground: "#D9D9D9",
  copyIcon: "#FFFFFF",
  recordRed: "#F4474B",
  recordDot: "#FFFFFF",
} as const;

export const SCRIPT_CARD_WIDTH = verticalScale(380);
export const SCRIPT_CARD_MIN_SIDE_MARGIN = verticalScale(4);
export const SCRIPT_CARD_HEIGHT = verticalScale(255);
export const SCRIPT_CARD_RADIUS = verticalScale(36);

export const SCRIPT_HEADER_HEIGHT = verticalScale(44);
export const SCRIPT_HEADER_PADDING_TOP = verticalScale(4);
export const SCRIPT_TITLE_LEFT = verticalScale(42);
export const SCRIPT_EDIT_RIGHT = verticalScale(48);
export const SCRIPT_TITLE_FONT_SIZE = verticalScale(13);
export const SCRIPT_TITLE_FONT_WEIGHT = "400" as const;
export const SCRIPT_EDIT_FONT_SIZE = verticalScale(13);
export const SCRIPT_EDIT_FONT_WEIGHT = "400" as const;

export const SCRIPT_HORIZONTAL_INSET = verticalScale(24);
export const SCRIPT_BOX_HEIGHT = verticalScale(150);
export const SCRIPT_BOX_RADIUS = verticalScale(28);
export const SCRIPT_BOX_BORDER_WIDTH = verticalScale(1);
export const SCRIPT_PLACEHOLDER_FONT_SIZE = verticalScale(18);
export const SCRIPT_PLACEHOLDER_LEFT = verticalScale(17);
export const SCRIPT_PLACEHOLDER_LINE_HEIGHT = verticalScale(18);
export const SCRIPT_PLACEHOLDER_CENTER_TOP = verticalScale(22);
export const SCRIPT_PLACEHOLDER_TOP =
  SCRIPT_PLACEHOLDER_CENTER_TOP - SCRIPT_PLACEHOLDER_LINE_HEIGHT / 2;

export const SCRIPT_INPUT_FONT_SIZE = verticalScale(25);
export const SCRIPT_INPUT_LINE_HEIGHT = verticalScale(30);
export const SCRIPT_INPUT_FONT_WEIGHT = "400" as const;
export const SCRIPT_INPUT_HORIZONTAL_PADDING = verticalScale(17);
export const SCRIPT_INPUT_VERTICAL_PADDING = verticalScale(11);
export const SCRIPT_BUTTON_DISABLED_OPACITY = 0.5;

export const SCRIPT_GAP = verticalScale(8);
export const SCRIPT_BUTTON_HEIGHT = verticalScale(44);
export const SCRIPT_BUTTON_RADIUS = SCRIPT_BUTTON_HEIGHT / 2;
export const SCRIPT_BUTTON_FONT_SIZE = verticalScale(14);
export const SCRIPT_BUTTON_FONT_WEIGHT = "500" as const;
export const SCRIPT_BOTTOM_PADDING = verticalScale(8);

export const SCRIPT_REVEAL_RISE = verticalScale(6);

export const SCRIPT_COLORS = {
  cardBackground: "#000000",
  title: "#FFFFFF",
  edit: COLORS.recordRed,
  scriptBoxBackground: "#0D0D0D",
  scriptBoxBorder: "#1A1A1A",
  placeholder: "#6E6E6E",
  inputText: "#E5E5E5",
  startButtonBackground: "#FFFFFF",
  startButtonLabel: "#000000",
} as const;

export const RECORD_PILL_WIDTH = verticalScale(120);
export const RECORD_PILL_HEIGHT = verticalScale(32);
export const RECORD_PILL_RADIUS = RECORD_PILL_HEIGHT / 2;

export const RECORD_CARD_HEIGHT = verticalScale(200);

export const RECORD_CARD_COLORS = {
  cardBackground: "#000000e8",
} as const;

export const KARAOKE_FONT_SIZE = verticalScale(38);
export const KARAOKE_LINE_HEIGHT = verticalScale(60);
export const KARAOKE_LETTER_SPACING = -0.5;

export const KARAOKE_CARD_OFFSET_Y = -verticalScale(20);

export const DEFAULT_SPEED = 1.2;

export const RECORDING_STATUS_TOP_OFFSET = verticalScale(15);
export const RECORDING_STATUS_PADDING_HORIZONTAL = verticalScale(24);
export const RECORDING_STATUS_DOT_SIZE = verticalScale(9);
export const RECORDING_STATUS_DOT_GAP = verticalScale(7);
export const RECORDING_STATUS_FONT_SIZE = verticalScale(14);
export const RECORDING_STATUS_FONT_WEIGHT = "600" as const;
export const RECORDING_STATUS_COLORS = {
  dot: COLORS.recordRed,
  label: "#FFFFFF",
  timer: "#FFFFFF",
  speed: "#FFFFFF",
} as const;

export const RECORDING_DOT_PULSE_MS = 1000;
export const RECORDING_DOT_MIN_OPACITY = 0.3;

export const RECORD_CONTENT_RISE = verticalScale(10);
export const RECORD_CONTENT_SCALE_FROM = 0.98;

export const RECORD_HOLD_MS = 100;

export const RECORD_COMPLETE_HOLD_MS = 160;

export const RECORD_CARD_FADE_DISTANCE = verticalScale(24);
