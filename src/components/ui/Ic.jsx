export function Ic({ icon: Icon, size = 18, ...rest }) {
    return <Icon size={size} strokeWidth={1.4} strokeLinecap="square" strokeLinejoin="miter" aria-hidden {...rest}/>;
}
