import DeviceDetector from "device-detector-js";

type UADataNavigator = Navigator & {
    userAgentData?: {
        platform: string;
        getHighEntropyValues: (
            hints: string[],
        ) => Promise<{ platformVersion?: string }>;
    };
};

const detector = new DeviceDetector();

export const getDeviceInfo = async () => {
    const result = detector.parse(navigator.userAgent);

    let os =
        [result.os?.name, result.os?.version].filter(Boolean).join(" ") ||
        "Unknown";

    if (os === "Windows 10.0") os = "Windows 10";

    // The user agent says "Windows 10" even on Windows 11,
    // so check Client Hints (Chrome and Edge, on HTTPS or localhost)
    const uaData = (navigator as UADataNavigator).userAgentData;
    if (uaData?.platform === "Windows") {
        try {
            const { platformVersion } = await uaData.getHighEntropyValues([
                "platformVersion",
            ]);
            const major = Number(platformVersion?.split(".")[0]);
            if (major >= 13) os = "Windows 11";
        } catch {
            // keep the value from the user agent
        }
    }

    const type = result.device?.type;
    const device =
        type === "smartphone" || type === "phablet"
            ? "Mobile"
            : type === "tablet"
              ? "Tablet"
              : "Desktop";

    return { os, browser: result.client?.name || "Unknown", device };
};