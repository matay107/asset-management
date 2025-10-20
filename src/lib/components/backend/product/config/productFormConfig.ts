import * as yup from "yup";



export const productFormConfig = {
   
    name: {
        fieldProp: {
            type: "text",
            label: "Product Name",
            placeholder: "Enter product name...",
            required: true
        },
        validate: yup.string().required("Product name is required"),
        isLocale: false
    },
    
    price: {
        fieldProp: {
            type: "number",
            label: "Price",
            placeholder: "0.00",
            required: true
        },
        validate: yup.number().min(0, "Price must be positive").required("Price is required"),
        isLocale: false
    },
    
    catId: {
        fieldProp: {
            type: "select",
            label: "Category",
            options: [],
            // options: [
            //     { value: 1, title: "Electronics" },
            //     { value: 2, title: "Clothing" },
            //     { value: 3, title: "Books" }
            // ],
            required: true
        },
        validate: yup.string().required("Category is required"),
        isLocale: false
    },


    description: {
        fieldProp: {
            type: "editor",
            label: "Description",
            placeholder: "Enter product description..."
        },
        validate: yup.string(),
        isLocale: true // รองรับหลายภาษา
    }
};