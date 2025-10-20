import { useTheme } from "@mui/material/styles";
import { Icon, styled, Skeleton } from "@mui/material";
import isImage from "is-image";
import Image from "next/image";
import { defaultStyles, FileIcon } from 'react-file-icon';
import type { ImageProps } from "next/image";
import { FileProp } from "@@types/BaseCMSTypes";
import { useState } from "react";

const Root = styled("div")(({ theme }) => ({
    position: "relative",
    marginBottom: 30,
    "& .icon": {
        width: theme.spacing(7)
    },
    "& .material-icons": {
        fontSize: theme.spacing(9)
    },
    "& .image-container": {
        position: "relative",
        width: "100%",
        height: 200,
        borderRadius: theme.spacing(1),
        overflow: "hidden",
        backgroundColor: theme.palette.grey[100],

        [theme.breakpoints.down('sm')]: {
            height: 150,
        },

        "&.loading": {
            backgroundColor: theme.palette.action.hover,
        },

        "&.error": {
            backgroundColor: theme.palette.error.light,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: theme.palette.error.contrastText,
        }
    },
}));

interface FileImageOrIconProps {
    item: FileProp;
    priority?: boolean;
    sizes?: string;
}

export function FileImageOrIcon({
    item,
    priority = false,
    sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
}: FileImageOrIconProps) {
    const theme = useTheme();
    const [imageLoading, setImageLoading] = useState(true);
    const [imageError, setImageError] = useState(false);

    if (item.type === "folder") {
        return (
            <Root>
                <Icon>folder</Icon>
            </Root>
        );
    }

    if (isImage(item.name)) {

        const imageProps: Partial<ImageProps> = {
            fill: true,
            sizes,
            style: {
                objectFit: "cover",
                transition: "opacity 0.3s ease-in-out",
                opacity: imageLoading ? 0 : 1,
            },
            priority,
            quality: 85,
            placeholder: "blur",
            blurDataURL: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q==",
            onLoad: () => setImageLoading(false),
            onError: () => {
                setImageError(true);
                setImageLoading(false);
            },
        };

        if (imageError) {
            return (
                <Root>
                    <div className="image-container error">
                        <Icon>broken_image</Icon>
                        <span style={{ marginLeft: 8 }}>Failed to load</span>
                    </div>
                </Root>
            );
        }

        return (
            <Root>
                <div className={`image-container ${imageLoading ? 'loading' : ''}`}>
                    {imageLoading && (
                        <Skeleton
                            variant="rectangular"
                            width="100%"
                            height="100%"
                            animation="wave"
                            style={{ position: "absolute", top: 0, left: 0 }}
                        />
                    )}
                    <Image
                        src={item.preview ?? item.url}
                        alt={item.name || "File preview"}
                        {...imageProps}
                    />
                </div>
            </Root>
        );

    } else {
        return (
            <Root>
                <div className="icon">
                    <FileIcon
                        extension={item.ext}
                        labelColor={theme.palette.secondary.main}
                        foldColor={theme.palette.secondary.main}
                        {...defaultStyles[item.ext]}
                    />
                </div>
            </Root>
        );
    }
}