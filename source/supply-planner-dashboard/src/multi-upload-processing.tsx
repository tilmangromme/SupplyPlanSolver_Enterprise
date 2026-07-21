import React, { useState } from 'react';

const REQUIRED_FILES = ['demand.csv', 'products.csv', 'facilities.csv']; // Example required files

interface OptimizationResult {
    'Week and Facility': string;
    'Chosen Products': number[];
    'Max Value': number;
    'Total Weight': number;
    'Facility ID': string;
    'Capacity': number;
}

interface ApiResponse {
    status: 'success' | 'error';
    rows?: number;
    results?: OptimizationResult[];
    message?: string;
}

function FileReception() {
    const [files, setFiles] = useState<File[]>([]);
    const [errors, setErrors] = useState<string[]>([]);
    const [status, setStatus] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [results, setResults] = useState<OptimizationResult[] | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);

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

        setErrors(rejected.map(name => `"${name}" is not a required file.`));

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

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setStatus('Uploading...');
        setResults(null);
        setApiError(null);

        const formData = new FormData();
        for (const requiredName of REQUIRED_FILES) {
            const file = files.find(f => f.name === requiredName);
            if (file) {
                formData.append(requiredName, file);
            }
        }

        try {
            const res = await fetch('/api/upload-csvs', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                throw new Error(`Server responded with ${res.status}`);
            }

            const data: ApiResponse = await res.json();

            if (data.status === 'success' && data.results) {
                setStatus(`Processed ${data.rows} rows.`);
                setResults(data.results);
            } else {
                setStatus('Processing failed.');
                setApiError(data.message ?? 'Unknown error from server.');
            }
        } catch (err) {
            setStatus('Upload failed.');
            setApiError(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="uploadPortal" style={{ maxWidth: 900, padding: '24px' }}>
            <h2 style={{ marginBottom: 4 }}>Supply Plan Optimizer</h2>
            <p style={{ marginTop: 0, color: '#555' }}>
                Upload demand, product, and facility data to generate a weekly production plan.
            </p>

            <input type="file" multiple onChange={handleFileChange} accept=".csv" />

            {errors.map(err => (
                <p key={err} style={{ color: '#b91c1c' }}>{err}</p>
            ))}

            <ul style={{ listStyle: 'none', padding: 0 }}>
                {REQUIRED_FILES.map(name => {
                    const uploaded = files.find(f => f.name === name)
                    return (
                        <li key={name} style={{ padding: '4px 0' }}>
                            {uploaded ? "✅" : "⬜"} {name}
                            {uploaded && (
                                <>
                                    {" "}({(uploaded.size / 1024).toFixed(1)} KB)
                                    <button
                                        onClick={() => removeFile(files.indexOf(uploaded))}
                                        style={{ marginLeft: 8 }}
                                    >
                                        Remove
                                    </button>
                                </>
                            )}
                        </li>
                    )
                })}
            </ul>

            {missingFiles.length > 0 && (
                <p style={{ color: '#555' }}>Still needed: {missingFiles.join(", ")}</p>
            )}

            <button onClick={handleSubmit} disabled={!isInputReady || isSubmitting}>
                {isSubmitting ? 'Processing...' : 'Submit'}
            </button>

            {status && <p>{status}</p>}

            {apiError && (
                <div style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: 6,
                    padding: '12px 16px',
                    color: '#b91c1c',
                    marginTop: 16,
                }}>
                    <strong>Error:</strong> {apiError}
                </div>
            )}

            {results && results.length > 0 && (
                <div style={{ marginTop: 24 }}>
                    <h3>Optimization Results</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #ddd', textAlign: 'left' }}>
                                    <th style={{ padding: '8px 12px' }}>Week / Facility</th>
                                    <th style={{ padding: '8px 12px' }}>Chosen Products</th>
                                    <th style={{ padding: '8px 12px' }}>Max Value</th>
                                    <th style={{ padding: '8px 12px' }}>Total Weight</th>
                                    <th style={{ padding: '8px 12px' }}>Facility ID</th>
                                    <th style={{ padding: '8px 12px' }}>Capacity</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((row, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '8px 12px' }}>{row['Week and Facility']}</td>
                                        <td style={{ padding: '8px 12px' }}>{row['Chosen Products'].join(', ')}</td>
                                        <td style={{ padding: '8px 12px' }}>{row['Max Value']}</td>
                                        <td style={{ padding: '8px 12px' }}>{row['Total Weight']}</td>
                                        <td style={{ padding: '8px 12px' }}>{row['Facility ID']}</td>
                                        <td style={{ padding: '8px 12px' }}>{row['Capacity']}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {results && results.length === 0 && (
                <p style={{ marginTop: 16, color: '#555' }}>
                    Processing completed, but no results were returned.
                </p>
            )}
        </div>
    )
}

export default FileReception
