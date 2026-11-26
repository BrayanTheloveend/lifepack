"use client";
import { Field, Input, NativeSelect, Textarea } from "@chakra-ui/react";
const control = {
    bg: "bg.subtle", borderColor: "border.emphasized", h: "44px", color: "fg",
    _placeholder: { color: "fg.subtle" },
    _focusVisible: { borderColor: "gold.500", boxShadow: "0 0 0 1px {colors.gold.500}", outline: "none" },
};
export function TextField({ label, hint, error, ...rest }) {
    return (<Field.Root invalid={!!error}>
      <Field.Label color="fg.muted" fontSize="sm" fontWeight="400">{label}</Field.Label>
      <Input {...control} {...rest}/>
      {hint && !error && <Field.HelperText color="fg.subtle">{hint}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>);
}
export function AreaField({ label, hint, ...rest }) {
    return (<Field.Root>
      <Field.Label color="fg.muted" fontSize="sm" fontWeight="400">{label}</Field.Label>
      <Textarea {...control} h="auto" minH="110px" py={3} {...rest}/>
      {hint && <Field.HelperText color="fg.subtle">{hint}</Field.HelperText>}
    </Field.Root>);
}
export function SelectField({ label, value, onChange, options, ...rest }) {
    return (<Field.Root>
      {label && <Field.Label color="fg.muted" fontSize="sm" fontWeight="400">{label}</Field.Label>}
      <NativeSelect.Root {...rest}>
        <NativeSelect.Field value={value} onChange={(e) => onChange(e.target.value)} {...control} css={{ "& option": { background: "#000", color: "#F3EEE2" } }}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </NativeSelect.Field>
        <NativeSelect.Indicator color="fg.muted"/>
      </NativeSelect.Root>
    </Field.Root>);
}
