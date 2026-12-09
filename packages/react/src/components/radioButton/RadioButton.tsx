import React from 'react';

import '../../styles/base.module.css';
import styles from './RadioButton.module.css';
import classNames from '../../utils/classNames';
import { AllElementPropsWithRef, MergeAndOverrideProps } from '../../utils/elementTypings';

export type RadioButtonProps = MergeAndOverrideProps<
  AllElementPropsWithRef<'input'>,
  {
    /**
     * Additional class names to apply to the radio button
     */
    className?: string;
    /**
     * The helper text content that will be shown below the input
     */
    helperText?: string;
    /**
     * The id of the input element
     */
    id: string;
    /**
     * The label for the radio button
     */
    label?: string | React.ReactNode;
    /**
     * Override or extend the styles applied to the component
     */
    style?: React.CSSProperties;
    /**
     * The value of the component
     */
    value?: string;
  }
>;

export const RadioButton = (props: RadioButtonProps) => {
  const {
    checked,
    className = '',
    disabled = false,
    helperText,
    id,
    label,
    onChange = () => null,
    style,
    value,
    ref,
    'aria-describedby': customAriaDescribedBy,
    ...rest
  } = props;
  /**
   * The radio button is controlled when the `checked` prop is given, even if its value is `undefined`.
   * `undefined` is treated as `false` to keep `checked={state === value}` style usage controlled from the first render.
   * When `checked` is not given at all, the radio button is uncontrolled and `defaultChecked` can be used.
   */
  const isControlled = Object.prototype.hasOwnProperty.call(props, 'checked');
  const checkedProps = isControlled ? { checked: checked ?? false } : {};
  if (label && typeof label !== 'string' && typeof label !== 'number') {
    // eslint-disable-next-line no-console
    console.warn(
      'Using ReactElement as a label is against good usability and accessibility practices. Please prefer plain strings.',
    );
  }

  const ariaDescribedBy =
    [customAriaDescribedBy, helperText && `${id}-helper`].filter((item) => item).join(' ') || undefined;
  return (
    <div className={classNames(styles.radioButton, className)} style={style}>
      <input
        ref={ref}
        id={id}
        className={classNames(styles.input)}
        onChange={onChange}
        value={value}
        type="radio"
        disabled={disabled}
        {...checkedProps}
        aria-describedby={ariaDescribedBy}
        {...rest}
      />
      <label htmlFor={id} className={classNames(styles.label)}>
        {label}
      </label>
      {helperText && (
        <div className={styles.helperText} id={`${id}-helper`}>
          {helperText}
        </div>
      )}
    </div>
  );
};
RadioButton.displayName = 'RadioButton';
