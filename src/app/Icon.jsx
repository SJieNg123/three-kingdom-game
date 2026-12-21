// An icon from the SVG symbols that the menu defines in src/app/screens.jsx.
export function Icon({ name }) {
  return (
    <svg>
      <use href={'#' + name} />
    </svg>
  );
}
