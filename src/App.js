import React, { useState, useEffect, useRef } from 'react';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Button,
    Divider,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Stack,
    Container,
    InputBase,
    Chip,
    Paper
} from '@mui/material';
import {
    Menu as MenuIcon,
    ChevronLeft as ChevronLeftIcon,
    Delete as DeleteIcon,
    Add as AddIcon,
    Folder as FolderIcon,
    Restore as RestoreIcon,
    DeleteForever as DeleteForeverIcon,
    Image as ImageIcon,
    Edit as EditIcon,
    Description as DescriptionIcon,
    Settings as SettingsIcon,
    PhotoLibrary as PhotoLibraryIcon
} from '@mui/icons-material';
import RichEditor from './components/RichEditor';

const theme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#0055FE',
        },
        background: {
            default: '#F0F2F5',
            paper: '#ffffff',
        },
        text: {
            primary: '#1A1A1A',
            secondary: '#666666',
        },
    },
    typography: {
        fontFamily: "'Inter', sans-serif",
        h1: {
            fontFamily: "'Playfair Display', serif",
        },
        h2: {
            fontFamily: "'Playfair Display', serif",
        },
        button: {
            textTransform: 'none',
            fontWeight: 700,
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                rounded: {
                    borderRadius: 16,
                },
            },
        },
    },
});

const drawerWidth = 300;

export default function App() {
    const [viewMode, setViewMode] = useState('edit');
    const [editingId, setEditingId] = useState(null);
    const [activeTab, setActiveTab] = useState('posts');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [coverImage, setCoverImage] = useState(null);
    const [selectedFolder, setSelectedFolder] = useState('General');

    const [savedPosts, setSavedPosts] = useState([]);
    const [trashPosts, setTrashPosts] = useState([]);
    const [folders, setFolders] = useState([
        { id: 'general', name: 'General' },
        { id: 'drafts', name: 'Drafts' },
    ]);

    const coverInputRef = useRef(null);

    useEffect(() => {
        const postsData = localStorage.getItem('lumina_posts_studio_v2');
        const trashData = localStorage.getItem('lumina_trash_studio_v2');
        const folderData = localStorage.getItem('lumina_folders_studio_v2');

        if (postsData) setSavedPosts(JSON.parse(postsData));
        if (trashData) setTrashPosts(JSON.parse(trashData));
        if (folderData) setFolders(JSON.parse(folderData));
    }, []);

    const clearEditor = () => {
        setTitle('');
        setContent('');
        setCoverImage(null);
        setEditingId(null);
        setViewMode('edit');
        setActiveTab('posts');
    };

    const handleSave = ({ silent = false, forceFolder = undefined } = {}) => {
        if (!title.trim() && !content.trim()) {
            if (!silent) alert("Please add some content to your story first.");
            return;
        }

        const isUpdating = editingId !== null;
        let destination = selectedFolder;
        if (forceFolder) {
            destination = forceFolder;
        } else if (selectedFolder === 'Drafts') {
            destination = 'General';
        }

        const postData = {
            id: isUpdating ? editingId : Date.now().toString(),
            title: title || 'Untitled Narrative',
            content,
            coverImage,
            folder: destination,
            timestamp: Date.now()
        };

        let updatedPosts;
        if (isUpdating) {
            updatedPosts = savedPosts.map(p => p.id === editingId ? postData : p);
        } else {
            updatedPosts = [postData, ...savedPosts];
        }

        setSavedPosts(updatedPosts);
        localStorage.setItem('lumina_posts_studio_v2', JSON.stringify(updatedPosts));

        setSelectedFolder(destination);

        if (!isUpdating) {
            if (!silent) alert(`New post created in ${destination}!`);
            setEditingId(postData.id);
        } else {
            if (!silent) {
                const movedMsg = (selectedFolder === 'Drafts' && destination === 'General')
                    ? " and published to General collection"
                    : "";
                alert(`Changes saved successfully${movedMsg}.`);
            }
        }
    };

    const loadPost = (post) => {
        setEditingId(post.id);
        setTitle(post.title);
        setContent(post.content);
        setCoverImage(post.coverImage);
        setSelectedFolder(post.folder);
        setViewMode('edit');
    };

    const moveToTrash = (id, e) => {
        e.stopPropagation();
        const postToTrash = savedPosts.find(p => p.id === id);
        if (!postToTrash) return;

        const updatedPosts = savedPosts.filter(p => p.id !== id);
        const updatedTrash = [postToTrash, ...trashPosts];

        setSavedPosts(updatedPosts);
        setTrashPosts(updatedTrash);

        localStorage.setItem('lumina_posts_studio_v2', JSON.stringify(updatedPosts));
        localStorage.setItem('lumina_trash_studio_v2', JSON.stringify(updatedTrash));

        if (editingId === id) clearEditor();
    };

    const restoreFromTrash = (id) => {
        const postToRestore = trashPosts.find(p => p.id === id);
        if (!postToRestore) return;

        const updatedTrash = trashPosts.filter(p => p.id !== id);
        const updatedPosts = [postToRestore, ...savedPosts];

        setSavedPosts(updatedPosts);
        setTrashPosts(updatedTrash);

        localStorage.setItem('lumina_posts_studio_v2', JSON.stringify(updatedPosts));
        localStorage.setItem('lumina_trash_studio_v2', JSON.stringify(updatedTrash));
    };

    const permanentlyDelete = (id) => {
        if (!confirm("Permanently delete this item? This action cannot be undone.")) return;
        const updatedTrash = trashPosts.filter(p => p.id !== id);
        setTrashPosts(updatedTrash);
        localStorage.setItem('lumina_trash_studio_v2', JSON.stringify(updatedTrash));
    };

    const emptyTrash = () => {
        if (!confirm("Empty the entire trash bin?")) return;
        setTrashPosts([]);
        localStorage.setItem('lumina_trash_studio_v2', JSON.stringify([]));
    };

    const createFolder = () => {
        const name = prompt("New Collection Name:");
        if (name && name.trim()) {
            const folderName = name.trim();
            const folderExists = folders.find(f => f.name.toLowerCase() === folderName.toLowerCase());
            if (folderExists) {
                alert("A collection with this name already exists.");
                return;
            }
            const newFolder = { id: folderName.toLowerCase().replace(/\s+/g, '-'), name: folderName };
            const updated = [...folders, newFolder];
            setFolders(updated);
            localStorage.setItem('lumina_folders_studio_v2', JSON.stringify(updated));
            setSelectedFolder(folderName);
        }
    };

    const allMedia = Array.from(new Set(
        savedPosts
            .map(p => p.coverImage)
            .filter((img) => !!img)
    ));

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

                {/* App Bar */}
                <AppBar position="fixed" elevation={0} sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', color: 'text.primary' }}>
                    <Toolbar variant="dense" sx={{ justifyContent: 'space-between' }}>
                        <Box display="flex" alignItems="center" gap={2}>
                            <IconButton
                                color="inherit"
                                edge="start"
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            >
                                <MenuIcon />
                            </IconButton>
                            <Box sx={{ width: 28, height: 28, bgcolor: 'text.primary', color: 'background.paper', borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Typography variant="caption" fontWeight="900" fontStyle="italic">L</Typography>
                            </Box>
                            <Typography variant="subtitle2" fontWeight="bold" sx={{ display: { xs: 'none', sm: 'block' } }}>
                                Eanok Studio
                            </Typography>
                            <Divider orientation="vertical" flexItem variant="middle" sx={{ mx: 2 }} />
                            <Box display="flex" alignItems="center" gap={1}>
                                <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ display: { xs: 'none', md: 'block' } }}>WORKSPACE</Typography>
                                <ChevronLeftIcon fontSize="small" color="disabled" sx={{ display: { xs: 'none', md: 'block' }, transform: 'rotate(180deg)' }} />
                                <Typography variant="caption" fontWeight="bold" sx={{ textTransform: 'uppercase' }}>
                                    {activeTab === 'trash' ? 'Trash Bin' : activeTab === 'assets' ? 'Media Library' : (editingId ? title || 'Editing' : 'New Page')}
                                </Typography>
                            </Box>
                        </Box>

                        <Stack direction="row" spacing={2} alignItems="center">
                            <Stack direction="row" sx={{ bgcolor: 'action.hover', p: 0.5, borderRadius: 1 }}>
                                <Button
                                    size="small"
                                    sx={{ bgcolor: viewMode === 'edit' ? 'background.paper' : 'transparent', color: viewMode === 'edit' ? 'text.primary' : 'text.secondary', boxShadow: viewMode === 'edit' ? 1 : 0 }}
                                    onClick={() => setViewMode('edit')}
                                >
                                    Editor
                                </Button>
                                <Button
                                    size="small"
                                    sx={{ bgcolor: viewMode === 'preview' ? 'background.paper' : 'transparent', color: viewMode === 'preview' ? 'text.primary' : 'text.secondary', boxShadow: viewMode === 'preview' ? 1 : 0 }}
                                    onClick={() => setViewMode('preview')}
                                >
                                    Preview
                                </Button>
                            </Stack>

                            <Button
                                variant="outlined"
                                size="small"
                                onClick={() => handleSave({ silent: true, forceFolder: 'Drafts' })}
                            >
                                Save Draft
                            </Button>
                            <Button
                                variant="contained"
                                size="small"
                                disableElevation
                                onClick={() => handleSave({ silent: false })}
                            >
                                {editingId
                                    ? (selectedFolder === 'Drafts' ? 'Publish' : 'Update')
                                    : 'Publish'}
                            </Button>
                        </Stack>
                    </Toolbar>
                </AppBar>

                {/* Sidebar - Drawer */}
                <Drawer
                    variant="persistent"
                    open={isSidebarOpen}
                    sx={{
                        width: drawerWidth,
                        flexShrink: 0,
                        '& .MuiDrawer-paper': {
                            width: drawerWidth,
                            boxSizing: 'border-box',
                            borderRight: '1px solid',
                            borderColor: 'divider',
                            mt: '48px',
                            height: 'calc(100% - 48px)',
                        },
                    }}
                >
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Stack direction="row">
                            {['posts', 'assets', 'settings'].map((tab) => (
                                <Button
                                    key={tab}
                                    fullWidth
                                    onClick={() => setActiveTab(tab)}
                                    sx={{
                                        borderRadius: 0,
                                        borderBottom: 2,
                                        borderColor: activeTab === tab ? 'primary.main' : 'transparent',
                                        color: activeTab === tab ? 'primary.main' : 'text.secondary',
                                        typography: 'caption',
                                        fontWeight: 900,
                                        letterSpacing: 1,
                                        py: 1.5
                                    }}
                                >
                                    {tab}
                                </Button>
                            ))}
                        </Stack>
                    </Box>

                    <Box sx={{ overflow: 'auto', p: 2 }}>
                        {activeTab === 'posts' && (
                            <Stack spacing={3}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" px={1}>
                                    <Typography variant="overline" color="text.secondary" fontWeight="900" letterSpacing={2}>Collections</Typography>
                                    <IconButton size="small" color="primary" onClick={createFolder}>
                                        <AddIcon fontSize="small" />
                                    </IconButton>
                                </Stack>

                                <Stack spacing={1}>
                                    {folders.map(folder => {
                                        const posts = savedPosts.filter(p => p.folder === folder.name);
                                        const isSelected = selectedFolder === folder.name;
                                        return (
                                            <Box key={folder.id}>
                                                <ListItemButton
                                                    selected={isSelected}
                                                    onClick={() => setSelectedFolder(folder.name)}
                                                    sx={{ borderRadius: 1 }}
                                                >
                                                    <ListItemIcon sx={{ minWidth: 32 }}>
                                                        <FolderIcon fontSize="small" color={isSelected ? "primary" : "disabled"} />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={folder.name}
                                                        primaryTypographyProps={{ variant: 'caption', fontWeight: 'bold' }}
                                                    />
                                                    <Typography variant="caption" color="text.disabled">{posts.length}</Typography>
                                                </ListItemButton>

                                                {isSelected && (
                                                    <Box sx={{ pl: 4, mt: 0.5 }}>
                                                        {posts.length === 0 ? (
                                                            <Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic', pl: 1 }}>Empty collection</Typography>
                                                        ) : (
                                                            posts.map(post => (
                                                                <ListItem
                                                                    key={post.id}
                                                                    disablePadding
                                                                    secondaryAction={
                                                                        <IconButton edge="end" size="small" onClick={(e) => moveToTrash(post.id, e)}>
                                                                            <DeleteIcon fontSize="small" sx={{ fontSize: 14 }} />
                                                                        </IconButton>
                                                                    }
                                                                    sx={{
                                                                        bgcolor: editingId === post.id ? 'background.paper' : 'transparent',
                                                                        borderRadius: 1,
                                                                        mb: 0.5,
                                                                        boxShadow: editingId === post.id ? 1 : 0
                                                                    }}
                                                                >
                                                                    <ListItemButton onClick={() => loadPost(post)} sx={{ py: 0.5, px: 1.5 }}>
                                                                        <ListItemText
                                                                            primary={post.title}
                                                                            primaryTypographyProps={{
                                                                                variant: 'caption',
                                                                                fontWeight: 'bold',
                                                                                color: editingId === post.id ? 'primary.main' : 'text.secondary',
                                                                                noWrap: true
                                                                            }}
                                                                        />
                                                                    </ListItemButton>
                                                                </ListItem>
                                                            ))
                                                        )}
                                                    </Box>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Stack>

                                <Box sx={{ pt: 3, borderTop: 1, borderColor: 'divider' }}>
                                    <Typography variant="overline" color="text.secondary" fontWeight="900" letterSpacing={2} px={1}>Options</Typography>
                                    <List dense>
                                        <ListItemButton onClick={clearEditor} sx={{ borderRadius: 1 }}>
                                            <ListItemIcon sx={{ minWidth: 32 }}><DescriptionIcon fontSize="small" /></ListItemIcon>
                                            <ListItemText primary="Add New Page" primaryTypographyProps={{ variant: 'caption', fontWeight: 'bold' }} />
                                        </ListItemButton>
                                        <ListItemButton onClick={() => setActiveTab('assets')} sx={{ borderRadius: 1 }}>
                                            <ListItemIcon sx={{ minWidth: 32 }}><PhotoLibraryIcon fontSize="small" /></ListItemIcon>
                                            <ListItemText primary="Media Library" primaryTypographyProps={{ variant: 'caption', fontWeight: 'bold' }} />
                                        </ListItemButton>
                                        <ListItemButton onClick={() => setActiveTab('trash')} sx={{ borderRadius: 1 }}>
                                            <ListItemIcon sx={{ minWidth: 32 }}><DeleteIcon fontSize="small" /></ListItemIcon>
                                            <ListItemText primary="Trash Bin" primaryTypographyProps={{ variant: 'caption', fontWeight: 'bold' }} />
                                        </ListItemButton>
                                    </List>
                                </Box>
                            </Stack>
                        )}

                        {activeTab === 'assets' && (
                            <Stack spacing={2} height="100%">
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="overline" color="text.secondary" fontWeight="900" letterSpacing={2}>Media Library</Typography>
                                    <Button size="small" onClick={() => setActiveTab('posts')}>Close</Button>
                                </Stack>

                                {allMedia.length === 0 ? (
                                    <Box sx={{ p: 4, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
                                        <ImageIcon sx={{ fontSize: 40, color: 'action.disabled', mb: 2 }} />
                                        <Typography variant="caption" display="block" fontWeight="bold">GALLERY EMPTY</Typography>
                                        <Typography variant="caption" color="text.secondary">Images used in headers will appear here.</Typography>
                                    </Box>
                                ) : (
                                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                                        {allMedia.map((img, i) => (
                                            <Box
                                                key={i}
                                                sx={{
                                                    aspectRatio: '1/1',
                                                    borderRadius: 2,
                                                    overflow: 'hidden',
                                                    position: 'relative',
                                                    bgcolor: 'action.hover',
                                                    '&:hover .overlay': { opacity: 1 }
                                                }}
                                            >
                                                <img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                <Box
                                                    className="overlay"
                                                    sx={{
                                                        position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.4)', opacity: 0, transition: 'opacity 0.2s',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                    }}
                                                >
                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        color="inherit"
                                                        sx={{ color: 'black', fontSize: '10px', py: 0.5, minWidth: 'auto' }}
                                                        onClick={() => { setCoverImage(img); setViewMode('edit'); }}
                                                    >
                                                        Set Header
                                                    </Button>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </Stack>
                        )}

                        {activeTab === 'trash' && (
                            <Stack spacing={2}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="overline" color="text.secondary" fontWeight="900" letterSpacing={2}>Trash Bin</Typography>
                                    {trashPosts.length > 0 && (
                                        <Button size="small" color="error" onClick={emptyTrash}>Empty All</Button>
                                    )}
                                </Stack>

                                {trashPosts.length === 0 ? (
                                    <Box sx={{ p: 4, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
                                        <DeleteIcon sx={{ fontSize: 40, color: 'action.disabled', mb: 2 }} />
                                        <Typography variant="caption" display="block" fontWeight="bold">TRASH IS EMPTY</Typography>
                                    </Box>
                                ) : (
                                    <Stack spacing={1}>
                                        {trashPosts.map(post => (
                                            <Paper key={post.id} variant="outlined" sx={{ p: 2 }}>
                                                <Typography variant="subtitle2" noWrap>{post.title}</Typography>
                                                <Stack direction="row" spacing={1} mt={1}>
                                                    <Button size="small" startIcon={<RestoreIcon />} onClick={() => restoreFromTrash(post.id)}>Restore</Button>
                                                    <Button size="small" color="error" startIcon={<DeleteForeverIcon />} onClick={() => permanentlyDelete(post.id)}>Delete</Button>
                                                </Stack>
                                            </Paper>
                                        ))}
                                    </Stack>
                                )}
                            </Stack>
                        )}

                        {activeTab === 'settings' && (
                            <Box p={2}>
                                <Typography variant="overline" color="text.secondary" fontWeight="900" letterSpacing={2}>Workspace Settings</Typography>
                                <Box mt={2}>
                                    <Typography variant="caption" fontWeight="bold" color="text.secondary">VISUAL THEME</Typography>
                                    <Stack direction="row" spacing={1} mt={1}>
                                        <Box sx={{ width: 40, height: 40, bgcolor: 'black', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                            <Box sx={{ width: 6, height: 6, bgcolor: 'white', opacity: 0.2, borderRadius: '50%' }} />
                                        </Box>
                                        <Box sx={{ width: 40, height: 40, bgcolor: 'white', border: 1, borderColor: 'divider', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                            <Box sx={{ width: 6, height: 6, bgcolor: 'black', opacity: 0.2, borderRadius: '50%' }} />
                                        </Box>
                                    </Stack>
                                </Box>
                            </Box>
                        )}
                    </Box>
                </Drawer>

                {/* Main Content */}
                <Box component="main" sx={{ flexGrow: 1, p: 3, pt: 8, overflow: 'hidden', height: '100%' }}>
                    {viewMode === 'edit' ? (
                        <Box sx={{ height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <Container maxWidth="md" sx={{ py: 4, flex: 1 }}>

                                {/* Header Image */}
                                <Box
                                    onClick={() => coverInputRef.current?.click()}
                                    sx={{
                                        width: '100%',
                                        aspectRatio: '21/9',
                                        bgcolor: 'background.paper',
                                        borderRadius: 8,
                                        border: '2px dashed',
                                        borderColor: coverImage ? 'transparent' : 'divider',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        overflow: 'hidden',
                                        cursor: 'pointer',
                                        position: 'relative',
                                        mb: 4,
                                        transition: 'all 0.2s',
                                        '&:hover': { borderColor: 'primary.main', '& .overlay': { opacity: 1 } },
                                        boxShadow: coverImage ? 3 : 0
                                    }}
                                >
                                    <input type="file" ref={coverInputRef} onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onloadend = () => setCoverImage(reader.result);
                                            reader.readAsDataURL(file);
                                        }
                                    }} style={{ display: 'none' }} accept="image/*" />

                                    {coverImage ? (
                                        <>
                                            <img src={coverImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            <Box className="overlay" sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.3)', opacity: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'opacity 0.2s' }}>
                                                <Chip label="CHANGE IMAGE" sx={{ bgcolor: 'white', fontWeight: 'bold' }} />
                                            </Box>
                                        </>
                                    ) : (
                                        <Stack alignItems="center" color="text.secondary">
                                            <ImageIcon sx={{ fontSize: 40, mb: 1, opacity: 0.5 }} />
                                            <Typography variant="caption" fontWeight="bold">ADD HEADER ASSET</Typography>
                                        </Stack>
                                    )}
                                </Box>

                                {/* Title Input */}
                                <InputBase
                                    placeholder="Page Title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    fullWidth
                                    multiline
                                    sx={{
                                        fontSize: { xs: '2rem', md: '3rem' },
                                        fontFamily: 'Playfair Display, serif',
                                        fontWeight: 700,
                                        textAlign: 'center',
                                        mb: 4
                                    }}
                                />

                                {/* Metadata */}
                                <Stack direction="row" spacing={2} justifyContent="center" alignItems="center" mb={4}>
                                    <Typography variant="caption" color="primary" fontWeight="bold" sx={{ textTransform: 'uppercase', letterSpacing: 2 }}>{selectedFolder}</Typography>
                                    <Box sx={{ width: 4, height: 4, bgcolor: 'divider', borderRadius: '50%' }} />
                                    <Typography variant="caption" color="text.disabled">EDITED {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Typography>
                                </Stack>

                                <RichEditor
                                    content={content}
                                    onChange={setContent}
                                    placeholder="Start designing your page content..."
                                />

                                <Box height={100} /> {/* Spacer */}
                            </Container>
                        </Box>
                    ) : (
                        <Box sx={{ height: '100%', overflowY: 'auto', bgcolor: 'background.paper' }}>
                            <Container maxWidth="lg" sx={{ py: 8 }}>
                                {coverImage && (
                                    <Box
                                        sx={{
                                            width: '100%',
                                            aspectRatio: '21/10',
                                            borderRadius: 8,
                                            overflow: 'hidden',
                                            boxShadow: 4,
                                            mb: 6
                                        }}
                                    >
                                        <img src={coverImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </Box>
                                )}

                                <Box maxWidth="md" mx="auto" textAlign="center" mb={6}>
                                    <Typography variant="h1" fontSize={{ xs: '3rem', md: '4.5rem' }} fontWeight="bold" gutterBottom>
                                        {title || 'Untitled Design'}
                                    </Typography>
                                </Box>

                                <Box maxWidth="md" mx="auto">
                                    <div
                                        dangerouslySetInnerHTML={{ __html: content }}
                                        style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.25rem', lineHeight: 1.8, color: '#1A1A1A' }}
                                    />
                                </Box>

                                <Box textAlign="center" mt={8} pt={4} borderTop={1} borderColor="divider">
                                    <Button onClick={() => setViewMode('edit')}>Back to Editor</Button>
                                </Box>
                            </Container>
                        </Box>
                    )}
                </Box>
            </Box>
        </ThemeProvider>
    );
}
