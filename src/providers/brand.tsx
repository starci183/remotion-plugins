// A provider's logo and its app icon as the iPhone home screen draws it. Without a registered logo (the default: the package
// ships none) the logo is the name in the brand colour and the icon a tile of the brand colour with the name in white.
import React from "react";
import { Glyph } from "../core/glyph";
import { iconUrl, logoUrl, PROVIDERS, type Provider, type ProviderKey } from "./registry";

/** A provider's logo at a height, kept to its own shape; a provider without a logo file gets its name in its colour. */
export const ProviderLogo = (props: { readonly provider: ProviderKey; readonly height: number }) => {
  const src = logoUrl(props.provider);
  const provider = PROVIDERS[props.provider] as Provider;
  if (src === null) return <WordMark provider={props.provider} size={props.height} />;
  return <img src={src} alt={provider.name} style={{ height: props.height, width: "auto", display: "block" }} />;
};

/** The name set as a word in the provider's colours (ZaloPay: "Zalo" blue, "Pay" green). */
export const WordMark = (props: { readonly provider: ProviderKey; readonly size: number }) => {
  const provider = PROVIDERS[props.provider] as Provider;
  const style = { fontSize: props.size * 0.78, fontWeight: 800, letterSpacing: -0.4, lineHeight: `${props.size}px` } as const;
  if (props.provider === "zalopay")
    return (
      <span style={style}>
        <span style={{ color: "#0068FF" }}>Zalo</span>
        <span style={{ color: "#00CF6A" }}>Pay</span>
      </span>
    );
  return <span style={{ ...style, color: provider.color }}>{provider.name}</span>;
};

/** A provider's app icon: its artwork on its ground, rounded the iPhone way. */
export const AppIcon = (props: { readonly provider: ProviderKey; readonly size: number }) => {
  const provider = PROVIDERS[props.provider] as Provider;
  const src = iconUrl(props.provider);
  const inset = ((provider.inset ?? 0) * props.size) / 62;
  const ground = src !== null || props.provider === "zalopay" ? provider.iconGround : provider.color;
  return (
    <span
      style={{
        width: props.size,
        height: props.size,
        borderRadius: props.size * 0.225,
        background: ground,
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        boxShadow: "0 2px 6px rgba(0,0,0,.18)",
        color: "#FFFFFF",
        flex: "none",
      }}
    >
      {src !== null ? (
        <img src={src} alt="" style={{ width: props.size - inset * 2, height: props.size - inset * 2, objectFit: "contain", display: "block" }} />
      ) : props.provider === "crm" ? (
        <Glyph name="contacts" size={props.size * 0.5} weight={2} />
      ) : props.provider === "zalopay" ? (
        <span style={{ transform: `scale(${props.size / 120})` }}>
          <WordMark provider={props.provider} size={36} />
        </span>
      ) : (
        <span style={{ fontSize: (props.size * 1.5) / Math.max(4, provider.name.length + 1), fontWeight: 800, letterSpacing: -0.3, color: "#FFFFFF", whiteSpace: "nowrap" }}>
          {provider.name}
        </span>
      )}
    </span>
  );
};
