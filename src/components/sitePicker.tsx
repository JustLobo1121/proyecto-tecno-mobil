import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Picker } from "@react-native-picker/picker";

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    overflow: "hidden",
    paddingHorizontal: Platform.OS === "android" ? 4 : 0,
  },
  picker: {
    height: Platform.OS === "ios" ? 180 : 52,
    width: "100%",
    color: "#0f172a",
  },
  pickerItem: {
    fontSize: 15,
    color: "#0f172a",
  },
});

export function SitePicker(
    { siteId, setSiteId, overview, }: 
    { siteId: string | null; setSiteId: (v: string | null) => void; overview: { sites: Array<{ id: string; name: string }> }; }
) {
  return (
    <View style={styles.wrapper}>
      <Picker
        selectedValue={siteId ?? ""}
        onValueChange={(v) => setSiteId(v === "" ? null : String(v))}
        mode="dropdown"
        style={styles.picker}
        itemStyle={styles.pickerItem} 
        dropdownIconColor="#334155"
      >
        <Picker.Item label="Centro: Todos" value="" color="#475569" />
        {overview.sites.map((s) => (
          <Picker.Item
            key={s.id}
            label={`Centro: ${s.name}`}
            value={s.id}
            color="#0f172a"
          />
        ))}
      </Picker>
    </View>
  );
}
