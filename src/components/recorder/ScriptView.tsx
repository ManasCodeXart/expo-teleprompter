import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
  type TextInputInstance,
} from "react-native";

import { DEFAULT_FONT_FAMILY } from "@/components/karaoke-sweep/constants";

import {
  SCRIPT_BOX_BORDER_WIDTH,
  SCRIPT_BOX_HEIGHT,
  SCRIPT_BOX_RADIUS,
  SCRIPT_BOTTOM_PADDING,
  SCRIPT_BUTTON_DISABLED_OPACITY,
  SCRIPT_BUTTON_HEIGHT,
  SCRIPT_BUTTON_RADIUS,
  SCRIPT_CARD_HEIGHT,
  SCRIPT_CARD_RADIUS,
  SCRIPT_CARD_WIDTH,
  SCRIPT_EDIT_FONT_SIZE,
  SCRIPT_EDIT_FONT_WEIGHT,
  SCRIPT_EDIT_RIGHT,
  SCRIPT_GAP,
  SCRIPT_HEADER_HEIGHT,
  SCRIPT_HEADER_PADDING_TOP,
  SCRIPT_HORIZONTAL_INSET,
  SCRIPT_INPUT_FONT_SIZE,
  SCRIPT_INPUT_FONT_WEIGHT,
  SCRIPT_INPUT_HORIZONTAL_PADDING,
  SCRIPT_INPUT_LINE_HEIGHT,
  SCRIPT_INPUT_VERTICAL_PADDING,
  SCRIPT_TITLE_FONT_SIZE,
  SCRIPT_TITLE_FONT_WEIGHT,
  SCRIPT_TITLE_LEFT,
  SCRIPT_BUTTON_FONT_SIZE,
  SCRIPT_BUTTON_FONT_WEIGHT,
  SCRIPT_COLORS,
} from "./constants";

const PLACEHOLDER = "Paste your script here...";

interface ScriptViewProps {
  width?: number;
  onStartRecording?: () => void;
  value: string;
  onChangeText: (text: string) => void;
  focusable?: boolean;
}

export { PLACEHOLDER };

function ScriptView({
  width = SCRIPT_CARD_WIDTH,
  onStartRecording,
  value,
  onChangeText,
  focusable = true,
}: ScriptViewProps) {
  const contentWidth = width - SCRIPT_HORIZONTAL_INSET * 2;

  const inputRef = useRef<TextInputInstance>(null);

  const [isEditing, setIsEditing] = useState(true);
  const focusOnEditRef = useRef(false);

  useEffect(() => {
    if (!focusable) {
      inputRef.current?.blur();
      Keyboard.dismiss();
    }
  }, [focusable]);

  useEffect(() => {
    if (isEditing && focusOnEditRef.current) {
      focusOnEditRef.current = false;
      inputRef.current?.focus();
    }
  }, [isEditing]);

  const handleDismissKeyboard = () => {
    setIsEditing(false);
    Keyboard.dismiss();
  };

  const handleEditPress = () => {
    if (!focusable) return;
    focusOnEditRef.current = true;
    setIsEditing(true);
    inputRef.current?.focus();
  };

  const hasScript = value.trim().length > 0;

  return (
    <TouchableWithoutFeedback
      accessible={false}
      onPress={handleDismissKeyboard}
    >
      <View style={[styles.card, { width }]}>
        <View style={styles.header}>
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={styles.title}
          >
            Script
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={handleEditPress}
            style={styles.editButton}
          >
            <Text allowFontScaling={false} numberOfLines={1} style={styles.edit}>
              Edit
            </Text>
          </Pressable>
        </View>

        <View style={[styles.scriptBox, { width: contentWidth }]}>
          <TextInput
            ref={inputRef}
            allowFontScaling={false}
            autoFocus={false}
            contextMenuHidden={false}
            editable={focusable && isEditing}
            focusable={focusable && isEditing}
            multiline
            onChangeText={onChangeText}
            placeholder={PLACEHOLDER}
            placeholderTextColor={SCRIPT_COLORS.placeholder}
            scrollEnabled
            style={styles.input}
            textAlignVertical="top"
            underlineColorAndroid="transparent"
            value={value}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !hasScript }}
          disabled={!hasScript}
          onPress={onStartRecording}
          style={[
            styles.startButton,
            { width: contentWidth },
            !hasScript && styles.startButtonDisabled,
          ]}
        >
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={styles.startButtonLabel}
          >
            Start Recording
          </Text>
        </Pressable>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SCRIPT_COLORS.cardBackground,
    borderRadius: SCRIPT_CARD_RADIUS,
    height: SCRIPT_CARD_HEIGHT,
    overflow: "hidden",
    paddingBottom: SCRIPT_BOTTOM_PADDING,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: SCRIPT_HEADER_HEIGHT,
    justifyContent: "space-between",
    paddingLeft: SCRIPT_TITLE_LEFT,
    paddingRight: SCRIPT_EDIT_RIGHT,
    paddingTop: SCRIPT_HEADER_PADDING_TOP,
  },
  title: {
    color: SCRIPT_COLORS.title,
    fontSize: SCRIPT_TITLE_FONT_SIZE,
    fontWeight: SCRIPT_TITLE_FONT_WEIGHT,
  },
  editButton: {
    justifyContent: "center",
  },
  edit: {
    color: SCRIPT_COLORS.edit,
    fontSize: SCRIPT_EDIT_FONT_SIZE,
    fontWeight: SCRIPT_EDIT_FONT_WEIGHT,
  },
  scriptBox: {
    backgroundColor: SCRIPT_COLORS.scriptBoxBackground,
    borderColor: SCRIPT_COLORS.scriptBoxBorder,
    borderRadius: SCRIPT_BOX_RADIUS,
    borderWidth: SCRIPT_BOX_BORDER_WIDTH,
    height: SCRIPT_BOX_HEIGHT,
    marginHorizontal: SCRIPT_HORIZONTAL_INSET,
    overflow: "hidden",
  },
  input: {
    backgroundColor: "transparent",
    borderWidth: 0,
    color: SCRIPT_COLORS.inputText,
    flex: 1,
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: SCRIPT_INPUT_FONT_SIZE,
    fontWeight: SCRIPT_INPUT_FONT_WEIGHT,
    includeFontPadding: false,
    lineHeight: SCRIPT_INPUT_LINE_HEIGHT,
    margin: 0,
    paddingHorizontal: SCRIPT_INPUT_HORIZONTAL_PADDING,
    paddingVertical: SCRIPT_INPUT_VERTICAL_PADDING,
    textAlign: "left",
    textAlignVertical: "top",
  },
  startButton: {
    alignItems: "center",
    backgroundColor: SCRIPT_COLORS.startButtonBackground,
    borderRadius: SCRIPT_BUTTON_RADIUS,
    height: SCRIPT_BUTTON_HEIGHT,
    justifyContent: "center",
    marginHorizontal: SCRIPT_HORIZONTAL_INSET,
    marginTop: SCRIPT_GAP,
  },
  startButtonDisabled: {
    opacity: SCRIPT_BUTTON_DISABLED_OPACITY,
  },
  startButtonLabel: {
    color: SCRIPT_COLORS.startButtonLabel,
    fontSize: SCRIPT_BUTTON_FONT_SIZE,
    fontWeight: SCRIPT_BUTTON_FONT_WEIGHT,
  },
});

export { ScriptView };
