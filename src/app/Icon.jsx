// An icon from the SVG symbols defined at the top of menu.html.
export function Icon({ name }) {
  return (
    <svg>
      <use href={'#' + name} />
    </svg>
  );
}
