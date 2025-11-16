// CSV Handler - Parses CSV files with UTF-8 support using PapaParse
class CSVHandler {
    // ===== PARSE CSV FILE =====

    static parseCSV(file) {
        return new Promise((resolve, reject) => {
            Papa.parse(file, {
                header: true,
                encoding: 'UTF-8',
                skipEmptyLines: true,
                dynamicTyping: false, // Keep all values as strings
                complete: (results) => {
                    if (results.errors.length > 0) {
                        console.warn('CSV parsing warnings:', results.errors);
                    }

                    const data = results.data;
                    const headers = results.meta.fields;

                    resolve({
                        data,
                        headers,
                        meta: results.meta
                    });
                },
                error: (error) => {
                    reject(error);
                }
            });
        });
    }

    // ===== VALIDATE CSV DATA =====

    static validateData(data, headers) {
        if (!data || data.length === 0) {
            return { valid: false, error: 'CSV file is empty' };
        }

        if (!headers || headers.length === 0) {
            return { valid: false, error: 'No headers found in CSV' };
        }

        // Check for duplicate headers
        const uniqueHeaders = new Set(headers);
        if (uniqueHeaders.size !== headers.length) {
            return { valid: false, error: 'Duplicate column names found in CSV' };
        }

        return { valid: true };
    }

    // ===== EXPORT TO CSV =====

    static exportToCSV(data, filename = 'export.csv') {
        const csv = Papa.unparse(data, {
            header: true,
            encoding: 'UTF-8'
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
    }

    // ===== UTILITY METHODS =====

    static getColumnValues(data, columnName) {
        return data.map(row => row[columnName]);
    }

    static filterData(data, filterFn) {
        return data.filter(filterFn);
    }

    static sortData(data, columnName, ascending = true) {
        return data.sort((a, b) => {
            const aVal = a[columnName];
            const bVal = b[columnName];

            if (aVal < bVal) return ascending ? -1 : 1;
            if (aVal > bVal) return ascending ? 1 : -1;
            return 0;
        });
    }
}
