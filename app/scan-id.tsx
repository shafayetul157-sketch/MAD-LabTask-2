// app/scan-id.tsx

import { useStudents } from "@/context/students-context";
import { BarcodeScanningResult, CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";

const STUDENT_ID_PATTERN = /^\d{2}-\d{5}-\d$/;

export default function ScanIdScreen() {
    const [permission, requestPermission] = useCameraPermissions();
    const { setScannedStudentId } = useStudents();
    const hasScannedRef = useRef(false);
    const hasRequestedRef = useRef(false);

    useEffect(() => {
        if (permission?.status === "undetermined" && !hasRequestedRef.current) {
            hasRequestedRef.current = true;
            requestPermission();
        }
    }, [permission?.status, requestPermission]);

    const handleBarcodeScanned = ({ data }: BarcodeScanningResult) => {
        if (hasScannedRef.current) return;
        const trimmed = data.trim();
        if (!STUDENT_ID_PATTERN.test(trimmed)) return;

        hasScannedRef.current = true;
        setScannedStudentId(trimmed);
        router.back();
    };

    if (!permission) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#0D9488" />
            </View>
        );
    }

    if (!permission.granted) {
        const isPermanentlyDenied = permission.status === "denied" && !permission.canAskAgain;

        return (
            <View style={styles.centered}>
                <Text style={styles.title}>Camera Permission Needed</Text>
                <Text style={styles.message}>
                    Allow camera access to scan a Student ID QR code (e.g. 22-12345-1).
                </Text>
                {isPermanentlyDenied ? (
                    <Pressable style={styles.primaryButton} onPress={() => Linking.openSettings()}>
                        <Text style={styles.primaryButtonText}>Open Settings</Text>
                    </Pressable>
                ) : (
                    <Pressable style={styles.primaryButton} onPress={requestPermission}>
                        <Text style={styles.primaryButtonText}>Allow Camera</Text>
                    </Pressable>
                )}
                <Pressable style={styles.secondaryButton} onPress={() => router.back()}>
                    <Text style={styles.secondaryButtonText}>Cancel</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <CameraView
                style={StyleSheet.absoluteFillObject}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={handleBarcodeScanned}
            />
            <View style={styles.overlay} pointerEvents="box-none">
                <View style={styles.topBanner}>
                    <Text style={styles.bannerText}>Point the camera at a Student ID QR code (NN-NNNNN-N)</Text>
                </View>
                <View style={styles.scanBox} />
                <Pressable style={styles.cancelButton} onPress={() => router.back()}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#000000" },
    centered: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
    },
    title: { fontSize: 18, fontWeight: "700", color: "#0D1F4E", marginBottom: 8, textAlign: "center" },
    message: { fontSize: 14, color: "#64748B", textAlign: "center", marginBottom: 20, lineHeight: 20 },
    primaryButton: {
        backgroundColor: "#0D9488",
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 10,
        marginBottom: 12,
        minWidth: 160,
        alignItems: "center",
    },
    primaryButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
    secondaryButton: {
        backgroundColor: "#F0F4F8",
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 10,
        minWidth: 160,
        alignItems: "center",
    },
    secondaryButtonText: { color: "#0D1F4E", fontWeight: "600", fontSize: 14 },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 40,
        paddingHorizontal: 20,
    },
    topBanner: {
        backgroundColor: "rgba(13, 31, 78, 0.8)",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
    },
    bannerText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600", textAlign: "center" },
    scanBox: {
        width: 220,
        height: 220,
        borderWidth: 3,
        borderColor: "#0D9488",
        borderRadius: 16,
        backgroundColor: "transparent",
    },
    cancelButton: {
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        paddingHorizontal: 28,
        paddingVertical: 12,
        borderRadius: 10,
    },
    cancelButtonText: { color: "#0D1F4E", fontWeight: "700", fontSize: 14 },
});
