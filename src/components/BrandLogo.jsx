// Logo DetailDesk (łuki + „DetailDesk”, wersja jasna na ciemne tło) – plik public/logo.svg
export default function BrandLogo({ height = 40, className = '' }) {
  const width = Math.round((height * 3036) / 520);
  return <img className={`brand-logo ${className}`.trim()} src={`${import.meta.env.BASE_URL}logo.svg`} width={width} height={height} alt="DetailDesk" />;
}
