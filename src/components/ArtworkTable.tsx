import { useState, useEffect, useRef } from 'react';
import { DataTable, DataTablePageEvent, DataTableSelectAllChangeEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Artwork, ArtworkResponse } from '@/types/artwork';
import { toast } from 'sonner';
import { ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

const API_BASE_URL = 'https://api.artic.edu/api/v1/artworks';

export const ArtworkTable = () => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<number>>(new Set());
  const [selectedRows, setSelectedRows] = useState<Artwork[]>([]);
  const [selectCount, setSelectCount] = useState<string>('');
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const rowsPerPage = 12;

  // Fetch artworks for a specific page
  const fetchArtworks = async (page: number) => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}?page=${page}&limit=${rowsPerPage}&fields=id,title,place_of_origin,artist_display,inscriptions,date_start,date_end`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch artworks');
      }

      const data: ArtworkResponse = await response.json();
      setArtworks(data.data);
      setTotalRecords(data.pagination.total);
    } catch (error) {
      toast.error('Failed to fetch artworks. Please try again.');
      console.error('Error fetching artworks:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchArtworks(currentPage);
  }, [currentPage]);

  // Update selected rows based on current page and selectedRowIds
  useEffect(() => {
    const currentPageSelectedRows = artworks.filter(artwork => 
      selectedRowIds.has(artwork.id)
    );
    setSelectedRows(currentPageSelectedRows);
  }, [artworks, selectedRowIds]);

  // Handle page change
  const onPageChange = (event: DataTablePageEvent) => {
    const newPage = (event.page ?? 0) + 1;
    setCurrentPage(newPage);
  };

  // Handle row selection
  const onSelectionChange = (e: { value: Artwork[] }) => {
    const newSelectedIds = new Set(selectedRowIds);
    
    // Get current page artwork IDs
    const currentPageIds = new Set(artworks.map(a => a.id));
    
    // Remove all current page IDs from selection
    currentPageIds.forEach(id => newSelectedIds.delete(id));
    
    // Add newly selected IDs
    e.value.forEach(artwork => newSelectedIds.add(artwork.id));
    
    setSelectedRowIds(newSelectedIds);
  };

  // Handle select all on current page
  const onSelectAllChange = (e: DataTableSelectAllChangeEvent) => {
    const newSelectedIds = new Set(selectedRowIds);
    
    if (e.checked) {
      // Add all current page IDs
      artworks.forEach(artwork => newSelectedIds.add(artwork.id));
    } else {
      // Remove all current page IDs - also clear the entire selection
      setSelectedRowIds(new Set());
      return;
    }
    
    setSelectedRowIds(newSelectedIds);
  };

  // Handle selecting N rows across multiple pages
  const handleSelectNRows = async () => {
    const count = parseInt(selectCount);
    if (isNaN(count) || count <= 0) {
      toast.error('Please enter a valid positive number');
      return;
    }

    setIsPopoverOpen(false);
    setSelectCount('');
    
    const newSelectedIds = new Set(selectedRowIds);
    let remaining = count;
    let page = currentPage;
    
    try {
      // Continue selecting across pages until we have enough
      while (remaining > 0 && page <= Math.ceil(totalRecords / rowsPerPage)) {
        // Fetch the page if it's not the current one
        let pageArtworks = page === currentPage ? artworks : [];
        
        if (page !== currentPage) {
          const response = await fetch(
            `${API_BASE_URL}?page=${page}&limit=${rowsPerPage}&fields=id,title,place_of_origin,artist_display,inscriptions,date_start,date_end`
          );
          
          if (!response.ok) break;
          
          const data: ArtworkResponse = await response.json();
          pageArtworks = data.data;
        }
        
        // Select rows from this page
        for (const artwork of pageArtworks) {
          if (remaining <= 0) break;
          if (!newSelectedIds.has(artwork.id)) {
            newSelectedIds.add(artwork.id);
            remaining--;
          }
        }
        
        page++;
      }
      
      setSelectedRowIds(newSelectedIds);
      const selected = count - remaining;
      toast.success(`Selected ${selected} row(s) across ${page - currentPage} page(s)`);
    } catch (error) {
      toast.error('Failed to select rows across pages');
      console.error('Error selecting rows:', error);
    }
  };

  // Custom header for checkbox column with chevron
  const checkboxHeader = () => (
    <div className="flex items-center gap-1">
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <button className="p-1 hover:bg-muted rounded transition-colors">
            <ChevronDown className="w-4 h-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-64">
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium mb-1 block">
                Select number of rows
              </label>
              <Input
                type="number"
                placeholder="Enter number"
                value={selectCount}
                onChange={(e) => setSelectCount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSelectNRows();
                  }
                }}
                min="1"
              />
            </div>
            <Button 
              onClick={handleSelectNRows} 
              className="w-full"
              size="sm"
            >
              Apply Selection
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Artwork Gallery
          </h1>
          <p className="text-muted-foreground">
            Browse artworks from The Art Institute of Chicago
          </p>
        </div>

        {/* Selection Panel */}
        {selectedRowIds.size > 0 && (
          <div className="mb-6 p-4 rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 rounded-full bg-[hsl(var(--selection-badge))] text-[hsl(var(--selection-badge-foreground))] font-semibold text-sm">
                  {selectedRowIds.size} selected
                </div>
                <span className="text-muted-foreground">
                  {selectedRowIds.size === 1 ? 'row' : 'rows'} selected across all pages
                </span>
              </div>
              <button
                onClick={() => setSelectedRowIds(new Set())}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Clear selection
              </button>
            </div>
          </div>
        )}

        {/* DataTable */}
        <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
          <DataTable
            value={artworks}
            selection={selectedRows}
            onSelectionChange={onSelectionChange}
            onSelectAllChange={onSelectAllChange}
            dataKey="id"
            paginator
            rows={rowsPerPage}
            totalRecords={totalRecords}
            lazy
            first={(currentPage - 1) * rowsPerPage}
            onPage={onPageChange}
            loading={loading}
            selectionMode="multiple"
            className="artwork-table"
            emptyMessage="No artworks found"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
          >
            <Column 
              selectionMode="multiple" 
              header={checkboxHeader}
              headerStyle={{ width: '3rem' }} 
            />
            <Column 
              field="title" 
              header="Title"
              style={{ minWidth: '200px' }}
              body={(rowData: Artwork) => (
                <div className="font-medium">{rowData.title || 'Untitled'}</div>
              )}
            />
            <Column 
              field="place_of_origin" 
              header="Place of Origin" 
              style={{ minWidth: '150px' }}
              body={(rowData: Artwork) => rowData.place_of_origin || '—'}
            />
            <Column 
              field="artist_display" 
              header="Artist" 
              style={{ minWidth: '200px' }}
              body={(rowData: Artwork) => rowData.artist_display || '—'}
            />
            <Column 
              field="inscriptions" 
              header="Inscriptions" 
              style={{ minWidth: '200px' }}
              body={(rowData: Artwork) => {
                const text = rowData.inscriptions || '—';
                return (
                  <div className="max-w-xs truncate" title={text}>
                    {text}
                  </div>
                );
              }}
            />
            <Column 
              field="date_start" 
              header="Date Start" 
              style={{ minWidth: '120px' }}
              body={(rowData: Artwork) => rowData.date_start || '—'}
            />
            <Column 
              field="date_end" 
              header="Date End" 
              style={{ minWidth: '120px' }}
              body={(rowData: Artwork) => rowData.date_end || '—'}
            />
          </DataTable>
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>Data provided by The Art Institute of Chicago API</p>
        </div>
      </div>

      <style>{`
        .artwork-table .p-datatable-header {
          background: hsl(var(--table-header));
          border-bottom: 1px solid hsl(var(--border));
          padding: 1rem;
        }
        
        .artwork-table .p-datatable-thead > tr > th {
          background: hsl(var(--table-header));
          color: hsl(var(--foreground));
          font-weight: 600;
          padding: 1rem;
          border-bottom: 2px solid hsl(var(--border));
        }
        
        .artwork-table .p-datatable-tbody > tr {
          background: hsl(var(--card));
          border-bottom: 1px solid hsl(var(--border));
        }
        
        .artwork-table .p-datatable-tbody > tr:hover {
          background: hsl(var(--table-row-hover));
        }
        
        .artwork-table .p-datatable-tbody > tr > td {
          padding: 1rem;
          color: hsl(var(--card-foreground));
        }
        
        .artwork-table .p-datatable-tbody > tr.p-highlight {
          background: hsl(var(--table-row-hover));
        }
        
        .artwork-table .p-checkbox .p-checkbox-box {
          border-color: hsl(var(--border));
        }
        
        .artwork-table .p-checkbox .p-checkbox-box.p-highlight {
          background: hsl(var(--primary));
          border-color: hsl(var(--primary));
        }
        
        .artwork-table .p-paginator {
          background: hsl(var(--card));
          color: hsl(var(--card-foreground));
          border-top: 1px solid hsl(var(--border));
          padding: 1rem;
        }
        
        .artwork-table .p-paginator .p-paginator-pages .p-paginator-page {
          color: hsl(var(--foreground));
          min-width: 2.5rem;
          height: 2.5rem;
          border-radius: 0.375rem;
        }
        
        .artwork-table .p-paginator .p-paginator-pages .p-paginator-page.p-highlight {
          background: hsl(var(--primary));
          color: hsl(var(--primary-foreground));
        }
        
        .artwork-table .p-paginator .p-paginator-pages .p-paginator-page:hover {
          background: hsl(var(--muted));
        }
        
        .artwork-table .p-paginator button {
          color: hsl(var(--foreground));
          min-width: 2.5rem;
          height: 2.5rem;
        }
        
        .artwork-table .p-paginator button:hover {
          background: hsl(var(--muted));
        }
        
        .artwork-table .p-datatable-loading-icon {
          color: hsl(var(--primary));
        }
      `}</style>
    </div>
  );
};
