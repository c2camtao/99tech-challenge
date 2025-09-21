const icons = import.meta.glob('@/submodules/token-icons/tokens/*.svg', {
  eager: true,
  import: 'default',
});

export const TokenIcon = ({
  symbol,
  size = 32,
}: {
  symbol: string;
  size?: number;
}) => {
  const key = `/src/submodules/token-icons/tokens/${symbol}.svg`;
  const src = icons[key] as string | undefined;

  if (!src) {
    return null;
  }

  return (
    <div
      className="flex h-8 w-8 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <img src={src} alt={symbol} className="h-full w-full object-contain" />
    </div>
  );
};
