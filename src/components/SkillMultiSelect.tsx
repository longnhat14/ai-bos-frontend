import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import type { PriceCatalogEntry } from '../lib/types';

interface Props {
  options: PriceCatalogEntry[];
  value: string[]; // danh sach ten dich vu (skillCode) da chon
  onChange: (value: string[]) => void;
}

/**
 * O chon "Ky nang can" CHI cho phep chon tu Bang gia dich vu da co - KHONG cho
 * go tu do them moi (theo dung yeu cau: neu dich vu chua co gia, phai vao
 * "Bang gia dich vu" khai gia truoc, tranh tao ticket voi ky nang khong ai
 * dinh gia duoc, dan den AI Pricing luon bao "thieu gia").
 *
 * Ho tro dieu huong ban phim: ArrowDown/ArrowUp di chuyen gach chan, Enter chon,
 * Backspace (khi o trong) xoa dich vu cuoi cung da chon, Escape dong dropdown.
 */
export function SkillMultiSelect({ options, value, onChange }: Props) {
  const [inputValue, setInputValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const availableOptions = options.filter((o) => !value.includes(o.skillCode));
  const filteredOptions = inputValue
    ? availableOptions.filter((o) => o.skillCode.toLowerCase().includes(inputValue.toLowerCase()))
    : availableOptions;

  // Reset gach chan ve dau moi khi danh sach loc thay doi, tranh gach chan
  // "treo" o vi tri khong con ton tai sau khi loc lai.
  useEffect(() => {
    setHighlightedIndex(0);
  }, [inputValue, isOpen]);

  function selectOption(skillCode: string) {
    onChange([...value, skillCode]);
    setInputValue('');
    setIsOpen(true); // giu mo de chon tiep dich vu khac lien tuc
  }

  function removeSkill(skillCode: string) {
    onChange(value.filter((s) => s !== skillCode));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setHighlightedIndex((i) => Math.min(i + 1, filteredOptions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredOptions[highlightedIndex];
      if (target) selectOption(target.skillCode);
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeSkill(value[value.length - 1]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <div
        className="w-full min-h-[42px] flex flex-wrap items-center gap-1.5 rounded-lg border border-ink-700/20 px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-teal-500"
        onClick={() => containerRef.current?.querySelector('input')?.focus()}
      >
        {value.map((skillCode) => (
          <span
            key={skillCode}
            className="flex items-center gap-1 bg-teal-500/15 text-teal-700 text-xs font-medium rounded-md px-2 py-1"
          >
            {skillCode}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeSkill(skillCode);
              }}
              className="hover:text-danger-500"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 150)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? 'Chọn dịch vụ cần...' : ''}
          className="flex-1 min-w-[120px] text-sm outline-none py-0.5"
        />
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-ink-700/10 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {filteredOptions.length === 0 && (
            <p className="px-3 py-2.5 text-xs text-ink-500">
              {options.length === 0
                ? 'Chưa có dịch vụ nào — vào "Bảng giá dịch vụ" để thêm trước.'
                : 'Không tìm thấy dịch vụ khớp.'}
            </p>
          )}
          {filteredOptions.map((option, index) => (
            <button
              type="button"
              key={option.id}
              onMouseDown={(e) => e.preventDefault()} // tranh input bi blur truoc khi click duoc xu ly
              onClick={() => selectOption(option.skillCode)}
              className={`w-full text-left px-3 py-2 text-sm ${
                index === highlightedIndex ? 'bg-teal-500/10' : 'hover:bg-paper'
              }`}
            >
              <span className="font-medium text-ink-900">{option.skillCode}</span>{' '}
              <span className="text-ink-500 text-xs">— {option.description}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
