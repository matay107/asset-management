import ProductForm from "@@components/backend/product/forms/ProductForm";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import { useRouter } from "next/router";
import { useCallback } from "react";
import {
    useSaveProduct
} from "@@hooks/service/backstage/productService";

export default function CreatePage() {
    const router = useRouter();
    const { id } = router.query;
    const productId = id || null;
    const saveMutate = useSaveProduct(productId ? Number(productId) : null);

    const handleSubmit = useCallback(async (data) => {
        console.log("Submitted data:", data);
        saveMutate.mutate(data, {
            onSuccess: async (response: any) => {
                if (response?.success) {
                    router.replace(`/backstage/product`, undefined, { shallow: true });
                }
            },
            onError: (error) => {
                console.error('Save error:', error);
                if (error.message.includes('Method') && error.message.includes('Not Allowed')) {
                    alert('ข้อผิดพลาด: API endpoint ไม่รองรับ method นี้');
                } else {
                    alert(`เกิดข้อผิดพลาด: ${error.message || 'ไม่สามารถบันทึกได้'}`);
                }
            }
        });
    }, [saveMutate, router]);

    return (
        <BackstageLayout>
            <ProductForm onSubmit={handleSubmit} />
        </BackstageLayout>
    );
}