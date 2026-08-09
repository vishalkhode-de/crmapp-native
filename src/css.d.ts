// NativeWind/react-native-css-interop don't ship type declarations for the
// Tailwind entry stylesheet imported for its side effect (`import
// './global.css'` in App.tsx) — declare it as an untyped module so that
// import doesn't fail type-checking.
declare module '*.css';
