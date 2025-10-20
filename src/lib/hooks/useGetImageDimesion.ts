import {useEffect, useState} from "react";
import _ from "lodash";

export default function useGetImageDimension(imageUrl) {

    const [dimension, setDimension] = useState({
        width: 0,
        height: 0
    });

    useEffect(() => {
        if (!_.isEmpty(imageUrl)) {

            const img = new Image();
            img.src = imageUrl;
            img.onload = () => {
                setDimension({
                    width: img.width,
                    height: img.height
                });
            };
        }
    }, [imageUrl])

    return [dimension]

}