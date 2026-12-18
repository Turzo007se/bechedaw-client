import { useState, useRef } from "react";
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
  const selection = useRef(0);
  async function choose(e) {
    const input = e.currentTarget,
      file = input.files[0];
    if (!file) return;
    const current = ++selection.current;
    input.setCustomValidity("Checking image…");
    try {
      if (
        file.size > 690000 ||
        !["image/jpeg", "image/webp", "image/png"].includes(file.type)
      )
        throw Error();
      const bitmap = await createImageBitmap(file),
        pixels = bitmap.width * bitmap.height;
      bitmap.close();
      if (pixels > 20000000) throw Error();
      const result = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      if (current === selection.current) {
        set(result);
        error("");
      }
    } catch {
      if (current === selection.current)
        error(
          "Invalid image. Choose a JPEG, PNG or WebP up to 690 KB and 20 megapixels.",
        );
    } finally {
      if (current === selection.current) {
        input.value = "";
        input.setCustomValidity("");
      }
    }
  }
  return (
    <div>
      <label>
        {label} · up to 690 KB
        <input
          type="file"
          accept="image/jpeg,image/webp,image/png"
          required={!optional && !src}
          onChange={choose}
        />
      </label>
      {err && <span role="alert">{err}</span>}
      {src && (
        <>
          <input type="hidden" value={src} name={name} />
          <img className="thumb" src={src} alt="Preview" />
          <button type="button" onClick={() => set("")}>
            Remove photo
          </button>
        </>
      )}
    </div>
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
