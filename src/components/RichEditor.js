import React, { useRef, useEffect } from 'react';
import {
    Box,
    Paper,
    Stack,
    IconButton,
    Select,
    MenuItem,
    Divider,
    Typography
} from '@mui/material';
import {
    Undo as UndoIcon,
    Redo as RedoIcon,
    FormatBold,
    FormatItalic,
    FormatUnderlined,
    FormatColorText,
    Title,
    Image as ImageIcon,
    HorizontalRule,
    FormatListBulleted,
    FormatAlignCenter,
    FormatClear
} from '@mui/icons-material';

const RichEditor = ({ content, onChange, placeholder }) => {
    const editorRef = useRef(null);
    const imageInputRef = useRef(null);
    const colorInputRef = useRef(null);

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== content) {
            editorRef.current.innerHTML = content;
        }
    }, [content]);

    const execCommand = (command, value = '') => {
        editorRef.current?.focus();
        document.execCommand(command, false, value);
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const handleImageUpload = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result;
                editorRef.current?.focus();
                // Insert with w-full style
                execCommand('insertHTML', `<div style="margin: 40px 0; clear: both; display: block;"><img src="${base64}" style="border-radius: 2rem; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); width: 100%; height: auto; max-width: 100%; object-fit: cover;" /></div><p><br></p>`);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleInput = () => {
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    return (
        <Paper
            elevation={3}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                height: '750px',
                borderRadius: '1.5rem',
                border: '1px solid',
                borderColor: 'divider',
                transition: 'all 0.2s',
                '&:focus-within': {
                    borderColor: 'primary.main',
                    boxShadow: (theme) => `0 0 0 4px ${theme.palette.primary.light}20`
                }
            }}
        >
            <input type="file" ref={imageInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" style={{ display: 'none' }} />
            <input
                type="color"
                ref={colorInputRef}
                onChange={(e) => execCommand('foreColor', e.target.value)}
                style={{ display: 'none' }}
            />

            {/* Toolbar */}
            <Stack
                direction="row"
                spacing={1}
                padding={1}
                alignItems="center"
                sx={{
                    borderBottom: 1,
                    borderColor: 'divider',
                    bgcolor: 'background.default',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                    backdropFilter: 'blur(10px)',
                    flexWrap: 'wrap'
                }}
            >

                {/* History Group */}
                <Stack direction="row" spacing={0.5} mr={1}>
                    <IconButton size="small" onClick={() => execCommand('undo')} title="Undo">
                        <UndoIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => execCommand('redo')} title="Redo">
                        <RedoIcon fontSize="small" />
                    </IconButton>
                </Stack>

                <Divider orientation="vertical" flexItem sx={{ height: 24, alignSelf: 'center' }} />

                {/* Font Controls */}
                <Select
                    native
                    defaultValue="3"
                    onChange={(e) => execCommand('fontSize', e.target.value)}
                    variant="standard"
                    disableUnderline
                    sx={{
                        fontSize: '13px',
                        fontWeight: 'bold',
                        color: 'text.secondary',
                        '&:hover': { color: 'text.primary' },
                        mx: 1
                    }}
                >
                    <option value="1">Small</option>
                    <option value="3">Normal</option>
                    <option value="4">Large</option>
                    <option value="5">X-Large</option>
                    <option value="6">XX-Large</option>
                    <option value="7">Huge</option>
                </Select>

                <Divider orientation="vertical" flexItem sx={{ height: 24, alignSelf: 'center' }} />

                <IconButton size="small" onClick={() => execCommand('bold')} title="Bold">
                    <FormatBold fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => execCommand('italic')} title="Italic">
                    <FormatItalic fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => execCommand('underline')} title="Underline">
                    <FormatUnderlined fontSize="small" />
                </IconButton>

                <IconButton
                    size="small"
                    onClick={() => colorInputRef.current?.click()}
                    title="Text Color"
                >
                    <FormatColorText fontSize="small" sx={{ color: 'red' }} />
                </IconButton>

                <Divider orientation="vertical" flexItem sx={{ height: 24, alignSelf: 'center' }} />

                <IconButton size="small" onClick={() => execCommand('formatBlock', 'H1')} title="H1">
                    <Title fontSize="small" sx={{ fontWeight: 900 }} />
                    <Typography variant="caption" sx={{ position: 'absolute', right: 2, bottom: 2, fontSize: '8px', fontWeight: 'bold' }}>1</Typography>
                </IconButton>
                <IconButton size="small" onClick={() => execCommand('formatBlock', 'H2')} title="H2">
                    <Title fontSize="small" sx={{ fontWeight: 700 }} />
                    <Typography variant="caption" sx={{ position: 'absolute', right: 2, bottom: 2, fontSize: '8px', fontWeight: 'bold' }}>2</Typography>
                </IconButton>

                <Divider orientation="vertical" flexItem sx={{ height: 24, alignSelf: 'center' }} />

                <IconButton
                    size="small"
                    onClick={() => imageInputRef.current?.click()}
                    sx={{ bgcolor: 'text.primary', color: 'background.paper', '&:hover': { bgcolor: 'text.secondary' } }}
                    title="Insert Image"
                >
                    <ImageIcon fontSize="small" />
                </IconButton>

                <IconButton size="small" onClick={() => execCommand('insertHorizontalRule')} title="Horizontal Line">
                    <HorizontalRule fontSize="small" />
                </IconButton>

                <Divider orientation="vertical" flexItem sx={{ height: 24, alignSelf: 'center' }} />

                <IconButton size="small" onClick={() => execCommand('insertUnorderedList')} title="List">
                    <FormatListBulleted fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => execCommand('justifyCenter')} title="Center">
                    <FormatAlignCenter fontSize="small" />
                </IconButton>

                <Box ml="auto">
                    <IconButton size="small" onClick={() => execCommand('removeFormat')} color="error" title="Clear Formatting">
                        <FormatClear fontSize="small" />
                    </IconButton>
                </Box>
            </Stack>

            {/* Editable Area */}
            <Box
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                sx={{
                    flex: 1,
                    p: { xs: 3, sm: 5 },
                    outline: 'none',
                    overflowY: 'auto',
                    typography: 'body1',
                    fontSize: '1.25rem',
                    lineHeight: 1.8,
                    color: 'text.primary',
                    bgcolor: 'background.paper',
                    '&:empty:before': {
                        content: 'attr(data-placeholder)',
                        color: 'text.disabled',
                        cursor: 'text'
                    }
                }}
                data-placeholder={placeholder}
            />
        </Paper>
    );
};

export default RichEditor;
