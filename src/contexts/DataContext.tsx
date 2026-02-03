import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface DataContextType {
    lastRefresh: number;
}

const DataContext = createContext<DataContextType>({ lastRefresh: 0 });

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [lastRefresh, setLastRefresh] = useState(0);

    useEffect(() => {
        // Initial fetch trigger
        setLastRefresh(Date.now());

        // Periodic refresh trigger every 1 second
        // The backend now updates automatically in the background, 
        // so we just need to tell components to fetch new data.
        const interval = setInterval(() => {
            setLastRefresh(Date.now());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <DataContext.Provider value={{ lastRefresh }}>
            {children}
        </DataContext.Provider>
    );
};

export const useDataRefresh = () => useContext(DataContext);
