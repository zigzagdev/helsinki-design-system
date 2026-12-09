import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';

import { RadioButton } from './RadioButton';
import { getCommonElementTestProps, getElementAttributesMisMatches } from '../../utils/testHelpers';

const radioProps = {
  label: 'label text',
  id: 'test',
};

describe('<RadioButton /> spec', () => {
  it('renders the component', () => {
    const { asFragment } = render(<RadioButton {...radioProps} />);
    expect(asFragment()).toMatchSnapshot();
  });
  it('should not have basic accessibility issues', async () => {
    const { container } = render(<RadioButton {...radioProps} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
  it('native html props are passed to the element', async () => {
    const inputProps = getCommonElementTestProps('input');
    const { getByTestId } = render(<RadioButton {...radioProps} {...inputProps} />);
    const element = getByTestId(inputProps['data-testid']);
    // className and style are set to the wrapper element, others to input
    expect(
      getElementAttributesMisMatches(element, { ...inputProps, style: undefined, className: undefined }),
    ).toHaveLength(0);
  });

  describe('aria-describedby', () => {
    it('keeps the ids of the texts when aria-describedby is given', () => {
      const { getByRole } = render(
        <RadioButton {...radioProps} helperText="Helper text" aria-describedby="custom-description" />,
      );
      expect(getByRole('radio').getAttribute('aria-describedby')).toBe('custom-description test-helper');
    });
    it('uses only the given aria-describedby when there are no texts', () => {
      const { getByRole } = render(<RadioButton id="test" label="label text" aria-describedby="custom-description" />);
      expect(getByRole('radio').getAttribute('aria-describedby')).toBe('custom-description');
    });
  });

  describe('controlled and uncontrolled usage', () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    const getRadio = (name: string) => screen.getByRole('radio', { name });

    it('can be used as an uncontrolled component with defaultChecked', async () => {
      const user = userEvent.setup();
      render(
        <>
          <RadioButton id="uncontrolled-1" name="uncontrolled" label="First" value="1" defaultChecked />
          <RadioButton id="uncontrolled-2" name="uncontrolled" label="Second" value="2" />
        </>,
      );
      expect(getRadio('First')).toBeChecked();
      expect(getRadio('Second')).not.toBeChecked();

      await user.click(getRadio('Second'));
      expect(getRadio('First')).not.toBeChecked();
      expect(getRadio('Second')).toBeChecked();
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('can be selected as an uncontrolled component when neither checked nor defaultChecked is given', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<RadioButton id="uncontrolled" label="Label" value="1" onChange={onChange} />);
      expect(getRadio('Label')).not.toBeChecked();

      await user.click(getRadio('Label'));
      expect(getRadio('Label')).toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('works as a controlled component', async () => {
      const user = userEvent.setup();
      const ControlledRadioButtons = () => {
        const [selected, setSelected] = useState('1');
        return (
          <>
            {['1', '2'].map((value) => (
              <RadioButton
                key={value}
                id={`controlled-${value}`}
                name="controlled"
                label={`Option ${value}`}
                value={value}
                checked={selected === value}
                onChange={(e) => setSelected(e.target.value)}
              />
            ))}
          </>
        );
      };
      render(<ControlledRadioButtons />);
      expect(getRadio('Option 1')).toBeChecked();

      await user.click(getRadio('Option 2'));
      expect(getRadio('Option 1')).not.toBeChecked();
      expect(getRadio('Option 2')).toBeChecked();
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('stays controlled by the checked prop when no onChange is given', async () => {
      const user = userEvent.setup();
      render(<RadioButton id="controlled-read-only" label="Label" value="1" checked={false} />);
      expect(getRadio('Label')).not.toBeChecked();

      await user.click(getRadio('Label'));
      expect(getRadio('Label')).not.toBeChecked();
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('treats checked={undefined} as an unselected controlled component (backwards compatibility)', async () => {
      const user = userEvent.setup();
      // The state does not have a value for the radio buttons initially
      const ControlledRadioButtons = () => {
        const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
        return (
          <RadioButton
            id="controlled-undefined"
            label="Label"
            value="1"
            checked={checkedItems['controlled-undefined']}
            onChange={(e) => setCheckedItems({ [e.target.id]: e.target.checked })}
          />
        );
      };
      render(<ControlledRadioButtons />);
      expect(getRadio('Label')).not.toBeChecked();

      await user.click(getRadio('Label'));
      expect(getRadio('Label')).toBeChecked();
      // No "A component is changing an uncontrolled input to be controlled" warning
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });
});
