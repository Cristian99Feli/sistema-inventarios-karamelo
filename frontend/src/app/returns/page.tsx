"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import * as XLSX from "xlsx";
import { API_BASE } from "@/lib/api";

interface ReturnedProduct {
  product_id: number;
  code: string;
  name: string;
  quantity: number;
}

interface ReturnRecord {
  id: number;
  tracking_number: string;
  carrier: string;
  created_by: string;
  created_at: string;
  observation: string;
  products: ReturnedProduct[];
}

const ITEMS_PER_PAGE = 10;

const ReturnsPage = () => {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [observation, setObservation] = useState("");
  const [returnDetail, setReturnDetail] = useState<ReturnedProduct[] | null>(null);
  const [selectedReturn, setSelectedReturn] = useState<ReturnRecord | null>(null);
  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [filteredReturns, setFilteredReturns] = useState<ReturnRecord[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchReturns();
  }, []);

  useEffect(() => {
    applyFiltersLocally();
  }, [searchQuery, startDate, endDate, returns]);

  const fetchReturns = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE}/returns/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setReturns(data);
    } catch (e: any) {
      setError("Error al cargar el historial de devoluciones: " + e.message);
      console.error("Error fetching returns:", e);
    }
  };

  const applyFiltersLocally = () => {
    const q = searchQuery.toLowerCase();
    const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
    const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null;

    const result = returns.filter((ret) => {
      const matchesQuery =
        (ret.tracking_number?.toLowerCase() || "").includes(q) ||
        (ret.carrier?.toLowerCase() || "").includes(q) ||
        (ret.created_by?.toLowerCase() || "").includes(q) ||
        (ret.observation?.toLowerCase() || "").includes(q);

      const returnDate = new Date(ret.created_at).getTime();
      const inDateRange = (!start || returnDate >= start) && (!end || returnDate <= end);

      return matchesQuery && inDateRange;
    });

    setFilteredReturns(result);
    setCurrentPage(1);
  };

  const handleSearchGuide = async () => {
    if (!trackingNumber) return;
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`${API_BASE}/returns/${encodeURIComponent(trackingNumber)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 404) {
        setReturnDetail(null);
        alert("No se encontró un despacho asociado a esa guía u orden.");
        return;
      }

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`HTTP error! status: ${res.status} - ${errorText}`);
      }

      const data = await res.json();
      setReturnDetail(data.products);
      setError("");
    } catch (e: any) {
      setError("Error al buscar la guía: " + e.message);
      console.error("Error searching guide:", e);
      setReturnDetail(null);
    }
  };

  const handleFinishReturn = async () => {
    if (!returnDetail || returnDetail.length === 0) return;
    const created_by = localStorage.getItem("userName") || "Operador";
    const token = localStorage.getItem("token");

    const payload = {
      tracking_number: trackingNumber,
      created_by,
      observation,
      products: returnDetail.map((p) => ({
        product_id: p.product_id,
        quantity: p.quantity,
      })),
    };

    try {
      const res = await fetch(`${API_BASE}/returns/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("Devolución registrada exitosamente.");
        setTrackingNumber("");
        setObservation("");
        setReturnDetail(null);
        fetchReturns();
      } else {
        const errorData = await res.json();
        alert("Error: " + errorData.detail);
        console.error("Error al registrar devolución:", errorData);
        setError("Error al registrar la devolución: " + errorData.detail);
      }
    } catch (e: any) {
      setError("Error de conexión al registrar la devolución: " + e.message);
      console.error("Error al registrar devolución:", e);
    }
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredReturns);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Devoluciones");
    XLSX.writeFile(workbook, "historial_devoluciones.xlsx");
  };

  const indexOfLastReturn = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstReturn = indexOfLastReturn - ITEMS_PER_PAGE;
  const currentReturnsForTable = filteredReturns.slice(indexOfFirstReturn, indexOfLastReturn);
  const totalPages = Math.ceil(filteredReturns.length / ITEMS_PER_PAGE);
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  const getPaginationNumbers = () => {
    const maxPagesToShow = 5;
    const pages = [];
    let startPage: number, endPage: number;

    if (totalPages <= maxPagesToShow) {
      startPage = 1;
      endPage = totalPages;
    } else {
      const maxPagesBeforeCurrentPage = Math.floor(maxPagesToShow / 2);
      const maxPagesAfterCurrentPage = Math.ceil(maxPagesToShow / 2) - 1;

      if (currentPage <= maxPagesBeforeCurrentPage) {
        startPage = 1;
        endPage = maxPagesToShow;
      } else if (currentPage + maxPagesAfterCurrentPage >= totalPages) {
        startPage = totalPages - maxPagesToShow + 1;
        endPage = totalPages;
      } else {
        startPage = currentPage - maxPagesBeforeCurrentPage;
        endPage = currentPage + maxPagesAfterCurrentPage;
      }
    }

    for (let i = startPage; i <= endPage; i++) pages.push(i);

    const displayedPages: (number | "...")[] = [];
    if (startPage > 1) {
      displayedPages.push(1);
      if (startPage > 2) displayedPages.push("...");
    }
    displayedPages.push(...pages);
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) displayedPages.push("...");
      displayedPages.push(totalPages);
    }
    return displayedPages;
  };

  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-7xl mx-auto">
      {error && <div className="text-destructive mb-4">{error}</div>}

      <div>
        <h2 className="text-xl font-bold mb-4">Registrar Devolución</h2>
        <Input
          placeholder="Escanea o escribe número de guía"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearchGuide()}
        />
        <Button className="mt-2" onClick={handleSearchGuide}>Buscar</Button>

        {returnDetail && (
          <>
            <div className="mt-4">
              <h3 className="text-md font-semibold">Productos en el despacho</h3>

              <div className="overflow-x-auto rounded-md border border-border bg-card mt-2">
                <table className="min-w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="p-2 text-left text-muted-foreground font-semibold">Código</th>
                      <th className="p-2 text-left text-muted-foreground font-semibold">Nombre</th>
                      <th className="p-2 text-left text-muted-foreground font-semibold">Cantidad Despachada</th>
                    </tr>
                  </thead>
                  <tbody>
                    {returnDetail.map((item, i) => (
                      <tr key={i} className="border-t border-border hover:bg-muted/40 transition-colors">
                        <td className="p-2">{item.code}</td>
                        <td className="p-2">{item.name}</td>
                        <td className="p-2">{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4">
              <label className="block mb-1 text-sm">Observación</label>
              <Input value={observation} onChange={(e) => setObservation(e.target.value)} />
            </div>

            <div className="mt-4 flex gap-2">
              <Button onClick={handleFinishReturn} variant="default">Finalizar Devolución</Button>
              <Button
                variant="outline"
                onClick={() => {
                  setTrackingNumber("");
                  setReturnDetail(null);
                  setObservation("");
                }}
              >
                Cancelar
              </Button>
            </div>
          </>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">Historial de Devoluciones</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          <Input placeholder="Buscar por guía u operador" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          <Button variant="outline" onClick={exportToExcel}>Exportar Excel</Button>
        </div>

        <div className="overflow-auto rounded-md border border-border bg-card">
          <table className="min-w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-2 text-left text-muted-foreground font-semibold">Guía</th>
                <th className="p-2 text-left text-muted-foreground font-semibold">Transportadora</th>
                <th className="p-2 text-left text-muted-foreground font-semibold">Fecha</th>
                <th className="p-2 text-left text-muted-foreground font-semibold">Operador</th>
                <th className="p-2 text-left text-muted-foreground font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {currentReturnsForTable.length > 0 ? (
                currentReturnsForTable.map((ret) => (
                  <tr key={ret.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                    <td className="p-2">{ret.tracking_number}</td>
                    <td className="p-2">{ret.carrier}</td>
                    <td className="p-2">{format(new Date(ret.created_at), "yyyy-MM-dd HH:mm")}</td>
                    <td className="p-2">{ret.created_by}</td>
                    <td className="p-2">
                      <Button size="sm" variant="outline" onClick={() => setSelectedReturn(ret)}>
                        Ver Detalle
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-4 text-center text-muted-foreground" colSpan={5}>
                    No se encontraron resultados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center mt-4 space-x-2">
            <Button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} variant="outline">
              Anterior
            </Button>

            {getPaginationNumbers().map((pageNumber, index) =>
              pageNumber === "..." ? (
                <span key={`ellipsis-${index}`} className="px-2 py-1 text-muted-foreground">...</span>
              ) : (
                <Button
                  key={pageNumber}
                  onClick={() => paginate(pageNumber as number)}
                  variant={currentPage === pageNumber ? "default" : "outline"}
                >
                  {pageNumber}
                </Button>
              )
            )}

            <Button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} variant="outline">
              Siguiente
            </Button>
          </div>
        )}
      </div>

      <Dialog open={selectedReturn !== null} onOpenChange={() => setSelectedReturn(null)}>
        <DialogContent>
          <DialogTitle>Detalle Devolución</DialogTitle>
          {selectedReturn && (
            <>
              <p className="text-sm mb-2 text-muted-foreground">Guía: <span className="text-foreground">{selectedReturn.tracking_number}</span></p>
              <p className="text-sm mb-2 text-muted-foreground">Transportadora: <span className="text-foreground">{selectedReturn.carrier}</span></p>
              <p className="text-sm mb-2 text-muted-foreground">Observación: <span className="text-foreground">{selectedReturn.observation}</span></p>
              <p className="text-sm mb-2 text-muted-foreground">Operador: <span className="text-foreground">{selectedReturn.created_by}</span></p>
              <p className="text-sm mb-2 text-muted-foreground">Fecha: <span className="text-foreground">{format(new Date(selectedReturn.created_at), "yyyy-MM-dd HH:mm")}</span></p>

              <ul className="text-sm space-y-1 mt-3">
                {selectedReturn.products.map((item, i) => (
                  <li key={i}>
                    <strong>{item.name}</strong> ({item.code}) - {item.quantity} unds
                  </li>
                ))}
              </ul>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReturnsPage;
