"use client";
import React from 'react';
import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';

const StyledBorderedBox = styled(Box)({
    position: 'relative',
    width: '100%',
    marginTop: '30px',
    border: '1px solid rgba(0, 0, 0, 0.23)',
    borderRadius: '4px',
    padding: '16px 12px',
});

const StyledLabel = styled('span')({
    position: 'absolute',
    top: '-12px',
    left: '12px',
    backgroundColor: 'white',
    padding: '0 4px',
    color: 'rgba(0, 0, 0, 0.6)',
    fontWeight: "bold"
});

interface Props {
    label: string;
    children: React.ReactNode;
}

const BorderBoxWithLabel: React.FC<Props> = ({ label, children }) => {
    return (
        <StyledBorderedBox>
            <StyledLabel>{label}</StyledLabel>
            <Box sx={{ mt: '15px',height: "45vh", overflowY: "auto" }}>{children}</Box>
        </StyledBorderedBox>
    );
};

export default BorderBoxWithLabel;
