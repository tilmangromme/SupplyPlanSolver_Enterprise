import React, { useState } from 'react';
import { useRef } from 'react'

const REQUIRED_FILES = ['demand.csv', 'products.csv', 'facilities.csv']; // Example required files==

function FileReception() {
    const [files, setFiles] = useState<File[]>([]);
    const [errors, setErrors] = useState<string[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const incoming = Array.from(e.target.files ?? []);

        const rejected: string[] = [];
        const accepted: File[] = [];
        for (const file of incoming) {
            if (REQUIRED_FILES.includes(file.name)) {
                accepted.push(file);
            } else {
                rejected.push(file.name);
            }
        }

        setErrors(rejected.map(name => `"${name}" is not a required file.` ));

        setFiles(prev => {
            const updated = [...prev];
            for (const file of accepted) {
                const index = updated.findIndex(f => f.name === file.name)
                if (index !== -1) {
                    updated[index] = file;
                } else {
                    updated.push(file)
                }
            }
            return updated
        });
        e.target.value = "";
    }
    
    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
    }

    const missingFiles = REQUIRED_FILES.filter(
        name => !files.some(f => f.name === name)
    );

    const isInputReady = missingFiles.length === 0;
    
    return (
        <div>
            <input type="file"  multiple onChange={handleFileChange} />
            {errors.map(err => (
                <p key={err} style={{color: 'red'}}>{err}</p>
            ))}

            <ul>
                {REQUIRED_FILES.map(name => {
                    const uploaded = files.find(f => f.name === name)
                    return (
                        <li key={name}>
                            {uploaded ? "[X]" : "[]"} {name}
                            {uploaded && (
                                <>
                                    {" "}({(uploaded.size / 1024).toFixed(1)} KB)
                                    <button onClick={() => removeFile(files.indexOf(uploaded))}>
                                        Remove
                                    </button>
                                </>
                            )}
                        </li>
                    )
                })}
            </ul>
            {missingFiles.length > 0 && (
                <p>Still needed: {missingFiles.join(", ")}</p>
            )}

            <button disabled={!isInputReady}>Submit</button>
        </div>
    )
}


   

export default FileReception
