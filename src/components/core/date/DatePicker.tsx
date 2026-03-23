"use client";
import * as React from "react";
import {
  DatePicker as MuiDatePicker,
  DatePickerProps,
} from "@mui/x-date-pickers";
import { TextField } from "@mui/material";

const DatePicker: React.FC<DatePickerProps<any>> = (props) => {
  const { slotProps, slots, format = "DD/MM/YYYY", ...otherProps } = props;

  return (
    <MuiDatePicker
      enableAccessibleFieldDOMStructure={false}
      format={format}
      slots={{
        textField: TextField,
        ...slots,
      }}
      slotProps={{
        ...slotProps,
        textField: {
          size: "small",
          fullWidth: true,
          sx: {
            fontSize: 14,
          },
          placeholder: "DD/MM/YYYY",
          ...slotProps?.textField,
        },
        day: {
          sx: { fontSize: 14 }, // calendar day font
        },
        calendarHeader: {
          sx: { fontSize: 14 }, // calendar header font
        },
      }}
      {...otherProps}
    />
  );
};

DatePicker.displayName = "DatePicker";

export default DatePicker;
