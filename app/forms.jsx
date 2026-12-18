import { useState } from "react";
export const values = (e) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};
export function Field({
  name,
  label,
  type = "text",
  value,
  optional,
  ...props
}) {
  const Tag = type === "textarea" ? "textarea" : "input";
  return (
    <label>
      {label || name[0].toUpperCase() + name.slice(1)}
      <Tag
        name={name}
        defaultValue={value}
        required={!optional}
        type={type}
        maxLength={type === "textarea" ? 2000 : 250}
        {...props}
      />
    </label>
  );
}
export function Picture({
  name = "image",
  label = "Photo",
  value = "",
  optional = false,
}) {
  const [src, set] = useState(value),
    [err, error] = useState("");
  return (
    <label>
      {label}
      <input
        type="file"
        accept="image/jpeg,image/webp,image/png"
        onChange={(e) => {
          const file = e.target.files[0];
          if (!file) return;
          if (file.size > 690000) {
            error("Choose a photo under 680 KB");
            set("");
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            set(reader.result);
            error("");
          };
          reader.readAsDataURL(file);
        }}
      />
      {err && <span>{err}</span>}
      {src.startsWith("data:") || src.startsWith("/") ? (
        <>
          <input type="hidden" value={src} name={name} />
          <button type="button" onClick={() => set("")}>
            Remove photo
          </button>
        </>
      ) : (
        <input
          value={src}
          onChange={(e) => set(e.target.value)}
          name={name}
          type="url"
          placeholder="Or paste an HTTPS image URL"
          pattern="https://.+"
          required={!optional}
        />
      )}
      {src && <img className="thumb" src={src} alt="Preview" />}
    </label>
  );
}
export function Business({ user }) {
  return (
    <>
      <Field
        name="businessName"
        label="Business name"
        value={user?.businessName}
      />
      <Field
        name="businessDescription"
        type="textarea"
        label="Business description"
        value={user?.businessDescription}
      />
      {!user && (
        <Picture name="nidOrDocument" label="Verification document (image)" />
      )}
    </>
  );
}
