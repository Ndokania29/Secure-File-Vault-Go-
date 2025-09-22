import { InputHTMLAttributes } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  description?: string
}

export default function Checkbox({ label, description, checked, className = '', ...props }: CheckboxProps) {
  return (
    <div className="flex items-start space-x-3">
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          className="sr-only"
          {...props}
        />
        <motion.div
          whileTap={{ scale: 0.95 }}
          onClick={() => props.onChange?.({ target: { checked: !checked } } as any)}
          className={`
            w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center transition-all duration-200
            ${checked 
              ? 'bg-emerald-600 border-emerald-600' 
              : 'border-gray-300 hover:border-gray-400'
            }
            ${className}
          `}
        >
          {checked && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            >
              <Check size={12} className="text-white" />
            </motion.div>
          )}
        </motion.div>
      </div>
      <div className="flex-1">
        <label className="text-sm font-medium text-gray-700 cursor-pointer" onClick={() => props.onChange?.({ target: { checked: !checked } } as any)}>
          {label}
        </label>
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </div>
    </div>
  )
}
