import React from 'react';

// Debug wrapper สำหรับ CustomField
export function DebugCustomField(props: any) {
    // แสดง props ที่ได้รับมา
    React.useEffect(() => {
        console.log('🔍 DebugCustomField received props:', {
            propKeys: Object.keys(props),
            value: props.value,
            hasOnChange: !!props.onChange,
            hasSetFieldValue: !!props.setFieldValue,
            name: props.name,
            type: props.type
        });
    }, [props]);

    // สร้าง input ธรรมดาก่อน แล้วค่อยแทนที่ด้วย CustomField
    return (
        <div style={{ border: '2px solid purple', padding: '5px', margin: '5px' }}>
            <div style={{ fontSize: '10px', color: 'purple', marginBottom: '3px' }}>
                🔍 Debug: {props.name} (Type: {props.type || 'text'})
            </div>

            {/* Option 1: Try standard input */}
            <div style={{ marginBottom: '5px' }}>
                <label style={{ fontSize: '11px', display: 'block' }}>Standard Input:</label>
                <input
                    type="text"
                    value={props.value || ''}
                    onChange={props.onChange}
                    onBlur={props.onBlur}
                    placeholder={`${props.name} (standard)`}
                    style={{
                        width: '100%',
                        padding: '4px',
                        border: '1px solid purple',
                        fontSize: '12px'
                    }}
                />
            </div>

            {/* Option 2: Try setFieldValue pattern */}
            <div>
                <label style={{ fontSize: '11px', display: 'block' }}>SetFieldValue Pattern:</label>
                <input
                    type="text"
                    value={props.value || ''}
                    onChange={(e) => {
                        if (props.setFieldValue) {
                            props.setFieldValue(props.name, e.target.value);
                        }
                    }}
                    placeholder={`${props.name} (setFieldValue)`}
                    style={{
                        width: '100%',
                        padding: '4px',
                        border: '1px solid orange',
                        fontSize: '12px'
                    }}
                />
            </div>

            <div style={{ fontSize: '9px', color: '#666', marginTop: '2px' }}>
                Current value:{`"${props.value || 'empty'}"`}
            </div>
        </div>
    );
}

// Debug wrapper สำหรับ CustomSelect
export function DebugCustomSelect(props: any) {
    React.useEffect(() => {
        console.log('🔍 DebugCustomSelect received props:', {
            propKeys: Object.keys(props),
            value: props.value,
            hasOnChange: !!props.onChange,
            options: props.options,
            name: props.name
        });
    }, [props]);

    return (
        <div style={{ border: '2px solid green', padding: '5px', margin: '5px' }}>
            <div style={{ fontSize: '10px', color: 'green', marginBottom: '3px' }}>
                🔍 Debug Select: {props.name}
            </div>

            <select
                value={props.value || ''}
                onChange={props.onChange}
                onBlur={props.onBlur}
                style={{
                    width: '100%',
                    padding: '4px',
                    border: '1px solid green',
                    fontSize: '12px'
                }}
            >
                <option value="">-- Select {props.name} --</option>
                {props.options && props.options.map((option: any, index: number) => (
                    <option key={index} value={option.value || option}>
                        {option.label || option}
                    </option>
                ))}
            </select>

            <div style={{ fontSize: '9px', color: '#666', marginTop: '2px' }}>
                Current value:{`"${props.value || 'empty'}"`}
            </div>
        </div>
    );
}