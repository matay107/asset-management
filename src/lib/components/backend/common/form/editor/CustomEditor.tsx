import React, { useEffect, useState, useRef, useCallback } from 'react'
import { FormHelperText, styled } from "@mui/material";
import formHelper from "@@helper/client/formHelper";
import useTranslation from "next-translate/useTranslation";
import { useTheme } from '@mui/material/styles';
import { useIntersection, useWindowSize } from "react-use";
import clsx from "clsx";

declare global {
    interface Window {
        CKEDITOR?: {
            tools: {
                callFunction: (functionNumber: number | string, url?: string, errorMessage?: string) => void;
            };
        };
        SetUrl?: (url: string, imgWidth?: number, imgHeight?: number, alt?: string) => void;
        debugImageSelect?: (...args: any[]) => void;
    }
}

const Root = styled("div")(({ theme }) => ({
    border: `1px solid ${theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.23)" : "rgba(0, 0, 0, 0.23)"}`,
    borderRadius: theme.shape.borderRadius,
    transition: theme.transitions.create(['border-color']),
    backgroundColor: "transparent",
    overflow: "hidden",

    "&:hover": {
        borderColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)",
    },

    "&:focus-within": {
        borderColor: theme.palette.primary.main,
        borderWidth: "2px",
        boxShadow: `0 0 0 1px ${theme.palette.primary.main}`,
    },

    "& .toolbar": {
        backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
        borderBottom: `1px solid ${theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)"}`,
        padding: "8px 12px",
        display: "flex",
        gap: "4px",
        flexWrap: "wrap",
        alignItems: "center",

        "& button": {
            backgroundColor: "transparent",
            border: `1px solid ${theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)"}`,
            borderRadius: "4px",
            padding: "4px 8px",
            fontSize: "13px",
            color: theme.palette.text.primary,
            cursor: "pointer",
            transition: theme.transitions.create(['background-color', 'border-color', 'color']),
            fontFamily: theme.typography.fontFamily,
            minWidth: "28px",
            height: "28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",

            "&:hover": {
                backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.04)",
                borderColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.3)",
            },

            "&.active": {
                backgroundColor: theme.palette.primary.main,
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
            },

            "&:disabled": {
                opacity: 0.3,
                cursor: "not-allowed",

                "&:hover": {
                    backgroundColor: "transparent",
                    borderColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)",
                }
            }
        },

        "& select": {
            backgroundColor: "transparent",
            border: `1px solid ${theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)"}`,
            borderRadius: "4px",
            padding: "4px 8px",
            fontSize: "13px",
            color: theme.palette.text.primary,
            fontFamily: theme.typography.fontFamily,
            cursor: "pointer",

            "&:hover": {
                borderColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.3)",
            },

            "&:focus": {
                outline: "none",
                borderColor: theme.palette.primary.main,
            },

            "& option": {
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
            }
        },

        "& .divider": {
            width: "1px",
            height: "20px",
            backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)",
            margin: "0 4px",
        }
    },

    "& .editor-content": {
        backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.09)" : "rgba(0, 0, 0, 0.06)",
        minHeight: "200px",
        padding: "16px",
        fontSize: "14px",
        fontFamily: theme.typography.fontFamily,
        lineHeight: 1.5,
        color: theme.palette.text.primary,
        border: "none",
        outline: "none",
        transition: theme.transitions.create(['background-color']),

        "&:hover": {
            backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.13)" : "rgba(0, 0, 0, 0.09)",
        },

        "&:focus": {
            backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.13)" : "rgba(0, 0, 0, 0.09)",
        },

        "&:empty:before": {
            content: "attr(data-placeholder)",
            color: theme.palette.text.secondary,
            opacity: 0.6,
            pointerEvents: "none",
        },

        // Typography styles
        "& h1, & h2, & h3, & h4, & h5, & h6": {
            color: theme.palette.text.primary,
            marginTop: "16px",
            marginBottom: "8px",
            fontWeight: 600,
        },

        "& h1": { fontSize: "2em" },
        "& h2": { fontSize: "1.5em" },
        "& h3": { fontSize: "1.25em" },
        "& h4": { fontSize: "1.1em" },
        "& h5": { fontSize: "1em" },
        "& h6": { fontSize: "0.9em" },

        "& p": {
            color: theme.palette.text.primary,
            marginBottom: "4px",

            "&:first-of-type": {
                marginTop: 0,
            },

            "&:last-child": {
                marginBottom: 0,
            }
        },

        "& strong, & b": {
            fontWeight: 600,
        },

        "& em, & i": {
            fontStyle: "italic",
        },

        "& u": {
            textDecoration: "underline",
        },

        "& s, & strike": {
            textDecoration: "line-through",
        },

        "& ul, & ol": {
            paddingLeft: "24px",
            marginBottom: "8px",

            "& li": {
                marginBottom: "4px",
                color: theme.palette.text.primary,
            }
        },

        "& blockquote": {
            borderLeft: `4px solid ${theme.palette.primary.main}`,
            marginLeft: "0",
            paddingLeft: "16px",
            color: theme.palette.text.secondary,
            fontStyle: "italic",
            marginBottom: "8px",
        },

        "& a": {
            color: theme.palette.primary.main,
            textDecoration: "underline",

            "&:hover": {
                opacity: 0.8,
            }
        },

        "& img": {
            maxWidth: "100%",
            height: "auto",
            borderRadius: "4px",
        },

        "& pre": {
            backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
            color: theme.palette.text.primary,
            padding: "12px",
            borderRadius: "4px",
            overflow: "auto",
            fontFamily: "monospace",
            fontSize: "13px",
            marginBottom: "8px",
        },

        "& code": {
            backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
            color: theme.palette.text.primary,
            padding: "2px 4px",
            borderRadius: "4px",
            fontSize: "0.9em",
            fontFamily: "monospace",
        },

        "& table": {
            borderCollapse: "collapse",
            width: "100%",
            marginBottom: "8px",

            "& th, & td": {
                border: `1px solid ${theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)"}`,
                padding: "8px 12px",
                textAlign: "left",
            },

            "& th": {
                backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
                fontWeight: 600,
            }
        }
    },

    "& .code-editor": {
        fontFamily: "Monaco, Menlo, 'Ubuntu Mono', Consolas, 'Courier New', monospace !important",
        fontSize: "13px !important",
        lineHeight: "1.4 !important",
        tabSize: "2",
        MozTabSize: "2",
        transition: theme.transitions.create(['background-color']),

        "&:hover": {
            backgroundColor: `${theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.13)" : "rgba(0, 0, 0, 0.09)"} !important`,
        },

        "&:focus": {
            outline: "none !important",
            backgroundColor: `${theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.13)" : "rgba(0, 0, 0, 0.09)"} !important`,
        },

        "&::placeholder": {
            color: `${theme.palette.text.secondary} !important`,
            opacity: "0.6 !important",
        },


    }
}));

const CustomEditor = ({ setFieldValue, ...props }) => {
    const { t } = useTranslation('backstage');
    const { width, height } = useWindowSize();
    const theme = useTheme();
    const intersectionRef = React.useRef(null);
    const intersection = useIntersection(intersectionRef, {
        root: null,
        rootMargin: '0px',
        threshold: 1
    });
    const [state, setState] = useState(false);
    const [isCodeView, setIsCodeView] = useState(false);
    const editorRef = useRef(null);

    useEffect(() => {
        if (state === false && intersection?.isIntersecting) {
            setState(true);
        }
    }, [intersection]);

    // Set initial content
    useEffect(() => {
        if (editorRef.current && props.value !== editorRef.current.innerHTML && !isCodeView) {
            editorRef.current.innerHTML = props.value || '';
        }
    }, [props.value, state, isCodeView]);

    const toggleCodeView = useCallback(() => {
        if (!isCodeView && editorRef.current) {
            // กำลังจะเปลี่ยนจาก visual เป็น code view
            // sync content จาก visual editor ไป form value
            if (setFieldValue && props.name) {
                setFieldValue(props.name, editorRef.current.innerHTML);
            }
        }
        setIsCodeView(prev => !prev);
    }, [isCodeView, setFieldValue, props.name]);

    const handleCodeKeyDown = useCallback((e) => {
        // Handle Tab key for indentation in code view
        if (e.key === 'Tab') {
            e.preventDefault();
            const textarea = e.target;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;

            // Insert 2 spaces for tab
            const newValue = textarea.value.substring(0, start) + '  ' + textarea.value.substring(end);

            // Update value
            textarea.value = newValue;

            // Restore cursor position
            textarea.selectionStart = textarea.selectionEnd = start + 2;

            // Trigger change event
            const event = new Event('input', { bubbles: true });
            textarea.dispatchEvent(event);
        }

        // Handle Ctrl+A for select all
        if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
            // ให้ browser handle select all ตามปกติ
            return;
        }
    }, []);

    const handleCodeChange = useCallback((e) => {
        if (setFieldValue && props.name) {
            setFieldValue(props.name, e.target.value);
        }
        // อัพเดต visual editor ด้วย
        if (editorRef.current) {
            editorRef.current.innerHTML = e.target.value;
        }
    }, [setFieldValue, props.name]);

    const handleInput = useCallback(() => {
        if (editorRef.current && setFieldValue && props.name) {
            const content = editorRef.current.innerHTML;
            setFieldValue(props.name, content);
        }
    }, [setFieldValue, props.name]);

    const execCmd = useCallback((command, value = null) => {
        document.execCommand(command, false, value);
        editorRef.current?.focus();
        handleInput();
    }, [handleInput]);

    const insertHTML = useCallback((html) => {
        console.log('insertHTML called with:', html);
        console.log('editorRef.current:', editorRef.current);
        console.log('document.queryCommandSupported insertHTML:', document.queryCommandSupported('insertHTML'));

        if (!editorRef.current) {
            console.error('editorRef.current is null');
            return;
        }

        // Focus editor ก่อน
        editorRef.current.focus();

        if (document.queryCommandSupported('insertHTML')) {
            console.log('Using execCommand insertHTML');
            const result = document.execCommand('insertHTML', false, html);
            console.log('execCommand result:', result);
        } else {
            console.log('Using fallback method');
            // Fallback for browsers that don't support insertHTML
            const selection = window.getSelection();
            console.log('Selection:', selection);
            console.log('Selection rangeCount:', selection.rangeCount);

            if (selection.rangeCount) {
                const range = selection.getRangeAt(0);
                console.log('Range:', range);
                range.deleteContents();
                const div = document.createElement('div');
                div.innerHTML = html;
                const frag = document.createDocumentFragment();
                while (div.firstChild) {
                    frag.appendChild(div.firstChild);
                }
                range.insertNode(frag);
                selection.removeAllRanges();
            } else {
                console.log('No selection range, appending to editor');
                // หากไม่มี selection ให้ append ที่ท้าย editor
                const div = document.createElement('div');
                div.innerHTML = html;
                while (div.firstChild) {
                    editorRef.current.appendChild(div.firstChild);
                }
            }
        }

        console.log('Editor content after insert:', editorRef.current.innerHTML);
        handleInput();
    }, [execCmd, handleInput]);

    const isCommandActive = useCallback((command) => {
        return document.queryCommandState(command);
    }, []);

    const handleKeyDown = useCallback((e) => {
        // Handle Tab key for indentation
        if (e.key === 'Tab') {
            e.preventDefault();
            execCmd('insertHTML', '&nbsp;&nbsp;&nbsp;&nbsp;');
        }

        // Handle Ctrl+B, Ctrl+I, etc.
        if (e.ctrlKey || e.metaKey) {
            switch (e.key.toLowerCase()) {
                case 'b':
                    e.preventDefault();
                    execCmd('bold');
                    break;
                case 'i':
                    e.preventDefault();
                    execCmd('italic');
                    break;
                case 'u':
                    e.preventDefault();
                    execCmd('underline');
                    break;
                case 'z':
                    e.preventDefault();
                    if (e.shiftKey) {
                        execCmd('redo');
                    } else {
                        execCmd('undo');
                    }
                    break;
            }
        }
    }, [execCmd]);

    const insertLink = useCallback(() => {
        const url = prompt('Enter URL:');
        if (url) {
            execCmd('createLink', url);
        }
    }, [execCmd]);


    const insertImage = useCallback(() => {
        // สร้าง unique function number สำหรับ callback
        const funcNum = Math.floor(Math.random() * 1000000);

        // เปิด popup window เหมือน CKEditor เดิม พร้อม parameters
        const windowWidth = width || 800;
        const windowHeight = height > 768 ? 768 : (height || 600);

        const left = (screen.width - windowWidth) / 2;
        const top = (screen.height - windowHeight) / 2;



        // สร้าง URL พร้อม CKEditor parameters
        const editorName = props.name || 'customEditor';
        const popupUrl = `/backstage/static/ckeditor?CKEditor=${editorName}&CKEditorFuncNum=${funcNum}&langCode=en`;

        const popup = window.open(
            popupUrl,
            'imageBrowser',
            `width=${windowWidth},height=${windowHeight},left=${left},top=${top},scrollbars=yes,resizable=yes,menubar=no,toolbar=no,location=no,status=no`
        );

        if (!popup) {
            alert('Please allow popups for this website to upload images.');
            return;
        }

        // สร้าง CKEDITOR API mock สำหรับ popup
        if (!window.CKEDITOR) {
            window.CKEDITOR = {
                tools: {
                    callFunction: function (functionNumber, url, errorMessage) {
                        console.log('CKEDITOR.tools.callFunction called:', { functionNumber, url, errorMessage, expectedFuncNum: funcNum });

                        // แปลง functionNumber เป็น number สำหรับการเปรียบเทียบ
                        const funcNumToCompare = typeof functionNumber === 'string' ? parseInt(functionNumber, 10) : functionNumber;

                        if (funcNumToCompare === funcNum) {
                            if (errorMessage) {
                                console.error('CKEditor error:', errorMessage);
                                alert(errorMessage);
                            } else if (url && url.trim()) {
                                try {
                                    // แก้ไข backslashes เป็น forward slashes
                                    let cleanUrl = url.trim().replace(/\\/g, '/');

                                    // เพิ่ม domain ถ้าเป็น relative path
                                    if (cleanUrl.startsWith('/')) {
                                        cleanUrl = window.location.origin + cleanUrl;
                                    } else if (!cleanUrl.startsWith('http')) {
                                        cleanUrl = window.location.origin + '/' + cleanUrl;
                                    }

                                    console.log('Inserting image:', cleanUrl);
                                    const imgTag = `<img src="${cleanUrl}" alt="Image" style="max-width: 100%; height: auto;" />`;

                                    // ใช้วิธีง่ายๆ: append โดยตรงก่อน
                                    if (editorRef.current) {
                                        console.log('Current editor content:', editorRef.current.innerHTML);
                                        editorRef.current.innerHTML += imgTag;
                                        console.log('New editor content:', editorRef.current.innerHTML);
                                        handleInput(); // Update form value
                                    } else {
                                        console.error('editorRef.current is null');
                                    }
                                } catch (error) {
                                    console.error('Error inserting image:', error);
                                }
                            }
                            popup?.close();
                        } else {
                            console.log('Function number mismatch:', { received: funcNumToCompare, expected: funcNum });
                        }
                    }
                }
            };
        } else {
            // ถ้ามี CKEDITOR อยู่แล้ว ให้เก็บ callback เดิม
            const originalCallFunction = window.CKEDITOR.tools.callFunction;
            window.CKEDITOR.tools.callFunction = function (functionNumber, url, errorMessage) {
                console.log('CKEDITOR.tools.callFunction called (with original):', { functionNumber, url, errorMessage, expectedFuncNum: funcNum });

                // แปลง functionNumber เป็น number สำหรับการเปรียบเทียบ
                const funcNumToCompare = typeof functionNumber === 'string' ? parseInt(functionNumber, 10) : functionNumber;

                if (funcNumToCompare === funcNum) {
                    if (errorMessage) {
                        console.error('CKEditor error:', errorMessage);
                        alert(errorMessage);
                    } else if (url && url.trim()) {
                        try {
                            // แก้ไข backslashes เป็น forward slashes
                            let cleanUrl = url.trim().replace(/\\/g, '/');

                            // เพิ่ม domain ถ้าเป็น relative path
                            if (cleanUrl.startsWith('/')) {
                                cleanUrl = window.location.origin + cleanUrl;
                            } else if (!cleanUrl.startsWith('http')) {
                                cleanUrl = window.location.origin + '/' + cleanUrl;
                            }

                            console.log('Inserting image:', cleanUrl);
                            const imgTag = `<img src="${cleanUrl}" alt="Image" style="max-width: 100%; height: auto;" />`;

                            // ใช้วิธีง่ายๆ: append โดยตรงก่อน
                            if (editorRef.current) {
                                console.log('Current editor content:', editorRef.current.innerHTML);
                                editorRef.current.innerHTML += imgTag;
                                console.log('New editor content:', editorRef.current.innerHTML);
                                handleInput(); // Update form value
                            } else {
                                console.error('editorRef.current is null');
                            }
                        } catch (error) {
                            console.error('Error inserting image:', error);
                        }
                    }
                    popup?.close();
                } else {
                    console.log('Function number mismatch, calling original:', { received: funcNumToCompare, expected: funcNum });
                    // เรียก original function สำหรับ CKEditor อื่นๆ
                    originalCallFunction.apply(this, arguments);
                }
            };
        }

        // Fallback: รองรับ SetUrl function เดิมด้วย
        const originalSetUrl = window.SetUrl;
        window.SetUrl = function (url, imgWidth, imgHeight, alt) {
            console.log('SetUrl called:', { url, imgWidth, imgHeight, alt });
            try {
                if (url && url.trim()) {
                    console.log('Inserting image via SetUrl:', url.trim());
                    let imgTag = `<img src="${url.trim()}" alt="${alt || 'Image'}" style="max-width: 100%; height: auto;"`;
                    if (imgWidth && imgHeight && !isNaN(imgWidth) && !isNaN(imgHeight)) {
                        imgTag += ` width="${imgWidth}" height="${imgHeight}"`;
                    }
                    imgTag += ' />';
                    insertHTML(imgTag);
                }
            } catch (error) {
                console.error('Error inserting image via SetUrl:', error);
            } finally {
                popup?.close();
            }
        };

        // เพิ่ม universal debugging เพื่อดูว่า popup เรียกอะไร
        const originalAlert = window.alert;
        const originalConsoleLog = console.log;

        // Override console.log ชั่วคราวเพื่อดู popup communication
        console.log = function (...args) {
            originalConsoleLog.apply(console, ['[DEBUG]', ...args]);
        };

        // เพิ่ม global debugging functions
        window.debugImageSelect = function (...args) {
            console.log('debugImageSelect called:', args);
        };

        // Monitor window object changes
        const originalWindowKeys = Object.keys(window);
        const checkNewFunctions = setInterval(() => {
            const newKeys = Object.keys(window).filter(key => !originalWindowKeys.includes(key));
            if (newKeys.length > 0) {
                console.log('New window functions detected:', newKeys);
            }
        }, 2000);
        const handleMessage = (event) => {
            // ตรวจสอบ origin เพื่อความปลอดภัย
            if (event.origin !== window.location.origin) {
                return;
            }

            console.log('PostMessage received:', event.data);

            // รองรับ message formats ต่างๆ
            if (event.data && typeof event.data === 'object') {
                // Format 1: { type: 'image', url: '...', width: 100, height: 100, alt: '...' }
                if (event.data.type === 'image' && event.data.url) {
                    console.log('Inserting image via postMessage:', event.data.url);
                    try {
                        let imgTag = `<img src="${event.data.url.trim()}" alt="${event.data.alt || 'Image'}" style="max-width: 100%; height: auto;"`;
                        if (event.data.width && event.data.height && !isNaN(event.data.width) && !isNaN(event.data.height)) {
                            imgTag += ` width="${event.data.width}" height="${event.data.height}"`;
                        }
                        imgTag += ' />';
                        insertHTML(imgTag);
                        popup?.close();
                    } catch (error) {
                        console.error('Error inserting image via postMessage:', error);
                    }
                }
                // Format 2: { url: '...', funcNum: 123456 }
                else if (event.data.url && event.data.funcNum === funcNum) {
                    console.log('Inserting image via postMessage funcNum:', event.data.url);
                    try {
                        const imgTag = `<img src="${event.data.url.trim()}" alt="Image" style="max-width: 100%; height: auto;" />`;
                        insertHTML(imgTag);
                        popup?.close();
                    } catch (error) {
                        console.error('Error inserting image via postMessage funcNum:', error);
                    }
                }
            }
            // Format 3: simple string URL
            else if (typeof event.data === 'string' && event.data.startsWith('http')) {
                console.log('Inserting image via postMessage string:', event.data);
                try {
                    const imgTag = `<img src="${event.data.trim()}" alt="Image" style="max-width: 100%; height: auto;" />`;
                    insertHTML(imgTag);
                    popup?.close();
                } catch (error) {
                    console.error('Error inserting image via postMessage string:', error);
                }
            }
        };

        window.addEventListener('message', handleMessage);

        // รองรับ URL hash communication (สำหรับ form submissions)
        const originalHash = window.location.hash;
        const checkHashChange = () => {
            if (window.location.hash !== originalHash) {
                const hash = window.location.hash.substring(1);
                console.log('Hash changed:', hash);

                // ตรวจสอบว่า hash มี image URL
                if (hash.startsWith('http') || hash.includes('image=')) {
                    let imageUrl = hash;
                    if (hash.includes('image=')) {
                        const params = new URLSearchParams(hash);
                        imageUrl = params.get('image');
                    }

                    if (imageUrl) {
                        console.log('Inserting image from URL hash:', imageUrl);
                        const imgTag = `<img src="${imageUrl}" alt="Image" style="max-width: 100%; height: auto;" />`;
                        insertHTML(imgTag);
                        window.location.hash = originalHash; // Reset hash
                        popup?.close();
                    }
                }
            }
        };

        window.addEventListener('hashchange', checkHashChange);
        const hashInterval = setInterval(checkHashChange, 500);

        // Store reference สำหรับ cleanup
        const cleanupMessage = () => {
            window.removeEventListener('message', handleMessage);
        };

        // Monitor popup และ cleanup
        const checkClosed = setInterval(() => {
            try {
                if (popup.closed) {
                    clearInterval(checkClosed);
                    clearInterval(checkNewFunctions); // ลบ function checker
                    clearInterval(hashInterval); // ลบ hash checker
                    window.removeEventListener('hashchange', checkHashChange);
                    cleanupMessage(); // ลบ message listener
                    // ลบ function ที่สร้างขึ้น
                    if (window.SetUrl && !originalSetUrl) {
                        delete window.SetUrl;
                    } else if (originalSetUrl) {
                        window.SetUrl = originalSetUrl;
                    }
                    // Restore console.log
                    console.log = originalConsoleLog;
                    delete window.debugImageSelect;
                } else {
                    // ตรวจสอบ localStorage สำหรับ communication
                    const imageData = localStorage.getItem('ckeditor_selected_image');
                    if (imageData && imageData !== 'null') {
                        console.log('Found image in localStorage:', imageData);
                        try {
                            const imageUrl = typeof imageData === 'string' && imageData.startsWith('http')
                                ? imageData
                                : JSON.parse(imageData).url || imageData;

                            if (imageUrl) {
                                console.log('Inserting image from localStorage:', imageUrl);
                                const imgTag = `<img src="${imageUrl}" alt="Image" style="max-width: 100%; height: auto;" />`;
                                insertHTML(imgTag);
                                localStorage.removeItem('ckeditor_selected_image');
                                popup?.close();
                            }
                        } catch (e) {
                            console.error('Error parsing localStorage image data:', e);
                        }
                    }

                    // ตรวจสอบ sessionStorage
                    const sessionImageData = sessionStorage.getItem('ckeditor_selected_image');
                    if (sessionImageData && sessionImageData !== 'null') {
                        console.log('Found image in sessionStorage:', sessionImageData);
                        try {
                            const imageUrl = typeof sessionImageData === 'string' && sessionImageData.startsWith('http')
                                ? sessionImageData
                                : JSON.parse(sessionImageData).url || sessionImageData;

                            if (imageUrl) {
                                console.log('Inserting image from sessionStorage:', imageUrl);
                                const imgTag = `<img src="${imageUrl}" alt="Image" style="max-width: 100%; height: auto;" />`;
                                insertHTML(imgTag);
                                sessionStorage.removeItem('ckeditor_selected_image');
                                popup?.close();
                            }
                        } catch (e) {
                            console.error('Error parsing sessionStorage image data:', e);
                        }
                    }
                }
            } catch (error) {
                clearInterval(checkClosed);
                clearInterval(checkNewFunctions); // ลบ function checker
                clearInterval(hashInterval); // ลบ hash checker
                window.removeEventListener('hashchange', checkHashChange);
                cleanupMessage(); // ลบ message listener
                if (window.SetUrl && !originalSetUrl) {
                    delete window.SetUrl;
                } else if (originalSetUrl) {
                    window.SetUrl = originalSetUrl;
                }
                // Restore console.log
                console.log = originalConsoleLog;
                delete window.debugImageSelect;
            }
        }, 1000);

        // Timeout fallback
        setTimeout(() => {
            clearInterval(checkClosed);
            clearInterval(checkNewFunctions); // ลบ function checker
            clearInterval(hashInterval); // ลบ hash checker
            window.removeEventListener('hashchange', checkHashChange);
            cleanupMessage(); // ลบ message listener
            if (window.SetUrl && !originalSetUrl) {
                delete window.SetUrl;
            } else if (originalSetUrl) {
                window.SetUrl = originalSetUrl;
            }
            // Restore console.log
            console.log = originalConsoleLog;
            delete window.debugImageSelect;
        }, 300000);

    }, [insertHTML, width, height, props.name]);

    const handlePaste = useCallback((e) => {
        e.preventDefault();
        const text = e.clipboardData.getData('text/plain');
        execCmd('insertText', text);
    }, [execCmd]);

    return (
        <Root ref={intersectionRef}>
            {state && (
                <div>
                    {!props.disabled && (
                        <div className="toolbar">
                            <select
                                onChange={(e) => execCmd('formatBlock', e.target.value)}
                                defaultValue=""
                                disabled={isCodeView}
                            >
                                <option value="">Format</option>
                                <option value="p">Paragraph</option>
                                <option value="h1">Heading 1</option>
                                <option value="h2">Heading 2</option>
                                <option value="h3">Heading 3</option>
                                <option value="h4">Heading 4</option>
                                <option value="h5">Heading 5</option>
                                <option value="h6">Heading 6</option>
                            </select>

                            <div className="divider" />

                            <button
                                type="button"
                                className={!isCodeView && isCommandActive('bold') ? 'active' : ''}
                                onClick={() => execCmd('bold')}
                                title="Bold (Ctrl+B)"
                                disabled={isCodeView}
                            >
                                <strong>B</strong>
                            </button>
                            <button
                                type="button"
                                className={!isCodeView && isCommandActive('italic') ? 'active' : ''}
                                onClick={() => execCmd('italic')}
                                title="Italic (Ctrl+I)"
                                disabled={isCodeView}
                            >
                                <em>I</em>
                            </button>
                            <button
                                type="button"
                                className={!isCodeView && isCommandActive('underline') ? 'active' : ''}
                                onClick={() => execCmd('underline')}
                                title="Underline (Ctrl+U)"
                                disabled={isCodeView}
                            >
                                <u>U</u>
                            </button>
                            <button
                                type="button"
                                className={!isCodeView && isCommandActive('strikeThrough') ? 'active' : ''}
                                onClick={() => execCmd('strikeThrough')}
                                title="Strikethrough"
                                disabled={isCodeView}
                            >
                                <s>S</s>
                            </button>

                            <div className="divider" />

                            <button
                                type="button"
                                onClick={() => execCmd('justifyLeft')}
                                title="Align Left"
                                disabled={isCodeView}
                            >
                                ⬅
                            </button>
                            <button
                                type="button"
                                onClick={() => execCmd('justifyCenter')}
                                title="Align Center"
                                disabled={isCodeView}
                            >
                                ↔
                            </button>
                            <button
                                type="button"
                                onClick={() => execCmd('justifyRight')}
                                title="Align Right"
                                disabled={isCodeView}
                            >
                                ➡
                            </button>

                            <div className="divider" />

                            <button
                                type="button"
                                onClick={() => execCmd('insertUnorderedList')}
                                title="Bullet List"
                                disabled={isCodeView}
                            >
                                • List
                            </button>
                            <button
                                type="button"
                                onClick={() => execCmd('insertOrderedList')}
                                title="Numbered List"
                                disabled={isCodeView}
                            >
                                1. List
                            </button>

                            <div className="divider" />

                            <button
                                type="button"
                                onClick={insertLink}
                                title="Insert Link"
                                disabled={isCodeView}
                            >
                                🔗
                            </button>
                            <button
                                type="button"
                                onClick={insertImage}
                                title="Insert Image"
                                disabled={isCodeView}
                            >
                                🖼
                            </button>

                            <div className="divider" />

                            <button
                                type="button"
                                onClick={() => execCmd('undo')}
                                title="Undo (Ctrl+Z)"
                                disabled={isCodeView}
                            >
                                ↶
                            </button>
                            <button
                                type="button"
                                onClick={() => execCmd('redo')}
                                title="Redo (Ctrl+Shift+Z)"
                                disabled={isCodeView}
                            >
                                ↷
                            </button>

                            <div className="divider" />

                            <button
                                type="button"
                                className={isCodeView ? 'active' : ''}
                                onClick={toggleCodeView}
                                title={isCodeView ? "Switch to Visual Editor" : "Switch to Code Editor"}
                            >
                                {isCodeView ? '👁' : '</>'}
                            </button>
                        </div>
                    )}

                    {isCodeView ? (
                        <textarea
                            className="code-editor"
                            value={props.value || ''}
                            onChange={handleCodeChange}
                            onKeyDown={handleCodeKeyDown}
                            disabled={!!props.disabled}
                            placeholder={`Enter HTML code here...

Example:
<p>Hello <strong>World</strong></p>
<img src="image.jpg" alt="Image" />

Tip: Use Tab for indentation`}
                            style={{
                                width: '100%',
                                minHeight: '250px',
                                maxHeight: '500px',
                                padding: '16px',
                                fontSize: '13px',
                                fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                                lineHeight: 1.4,
                                color: theme.palette.text.primary,
                                backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.09)" : "rgba(0, 0, 0, 0.06)",
                                border: 'none',
                                outline: 'none',
                                resize: 'vertical',
                                whiteSpace: 'pre-wrap',
                                wordWrap: 'break-word',
                                ...(props.disabled && {
                                    backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
                                    cursor: "not-allowed",
                                    opacity: 0.7,
                                })
                            }}
                        />
                    ) : (
                        <div
                            ref={editorRef}
                            className="editor-content"
                            contentEditable={!props.disabled}
                            onInput={handleInput}
                            onKeyDown={handleKeyDown}
                            onPaste={handlePaste}
                            data-placeholder={props.placeholder || "เริ่มเขียนเนื้อหา..."}
                            suppressContentEditableWarning={true}
                            style={{
                                ...(props.disabled && {
                                    backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
                                    cursor: "not-allowed",
                                    opacity: 0.7,
                                })
                            }}
                        />
                    )}
                </div>
            )}

            {props?.fieldDescription && (
                <FormHelperText style={{ marginTop: '8px' }}>
                    {t(props.fieldDescription)}
                </FormHelperText>
            )}

            {props.helperText && (
                <FormHelperText error={props.error} style={{ marginTop: '4px' }}>
                    {props.helperText}
                </FormHelperText>
            )}

            {props?.counter === true && (
                <FormHelperText style={{ display: "block", marginTop: '4px' }}>
                    {t("component.input.total_count", {
                        "count": formHelper.stripTag(props.value || '').replaceAll("\n", "").length
                    })}
                </FormHelperText>
            )}

            {!!props.revisionData && (
                <div className={clsx("revision", (props.value !== props.revisionData) && "changed")}
                    style={{
                        marginTop: '16px',
                        padding: '16px',
                        backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
                        borderRadius: theme.shape.borderRadius,
                        border: `1px solid ${theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)"}`
                    }}>
                    <div dangerouslySetInnerHTML={{ __html: props.revisionData }} />
                </div>
            )}
        </Root>
    );
};

export default CustomEditor;