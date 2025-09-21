import { useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandInput,
  CommandEmpty,
} from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { TokenIcon } from '@/components/TokenIcon';

const TokenSelector = ({
  value,
  onChange,
  tokens,
  exclude,
}: {
  value: string;
  onChange: (val: string) => void;
  tokens: string[];
  exclude?: string;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className="w-56 justify-between"
        >
          <div className="flex items-center gap-2">
            {value && <TokenIcon size={24} symbol={value} />}
            <span>{value || 'Select token'}</span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-0">
        <Command>
          <CommandInput placeholder="Search token..." />
          <CommandEmpty>No token found.</CommandEmpty>
          <div className="max-h-64 overflow-y-auto">
            <CommandGroup>
              {tokens
                .filter((t) => t !== exclude)
                .map((token) => (
                  <CommandItem
                    key={token}
                    value={token}
                    onSelect={(val) => {
                      onChange(val);
                      setOpen(false);
                    }}
                  >
                    <TokenIcon symbol={token} />
                    <span className="ml-2">{token}</span>
                  </CommandItem>
                ))}
            </CommandGroup>
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default TokenSelector;
