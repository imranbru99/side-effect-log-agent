import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#1b2430",
          color: "#f0b45a",
          fontSize: 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Georgia",
          fontStyle: "italic",
        }}
      >
        A
      </div>
    ),
    size,
  );
}
