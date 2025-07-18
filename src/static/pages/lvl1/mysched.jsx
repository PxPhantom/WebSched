"use client"

import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import "../../css/mysched.css"
import html2canvas from "html2canvas"
import { PDFDocument, PDFName, PDFString } from 'pdf-lib'
import Header from "./header.jsx"
import * as img from "../../img/images.js"
import extractChunks from "png-chunks-extract"
import encodeChunks from "png-chunks-encode"
import { timetableAPI } from "./api-utils.js"
import { showToast } from '../../components/toastq.jsx';
import '../../css/toast.css';

function MySched() {
    const [currentTime, setCurrentTime] = useState("")
    const [timezoneInfo, setTimezoneInfo] = useState({ label: "", offset: 0 })
    const [tables, setTables] = useState([])
    const [user_search_input, setSearchTerm] = useState("")
    const [tempTableName, setTempTableName] = useState("");
    const [editingNameIndex, setEditingNameIndex] = useState(null);
    const [isEditing, setIsEditing] = useState(false)
    const [currentTable, setCurrentTable] = useState(null)
    const [expandedIndex, setExpandedIndex] = useState(null)
    const daysToShow = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    const filteredTables = tables.filter((table) => table.name.toLowerCase().includes(user_search_input.toLowerCase()))
    const [blocks, setBlocks] = useState([])
    const [newBlockName, setNewBlockName] = useState("")
    const newBlockColorRef = useRef("#00ccff");
    const [placedBlocks, setPlacedBlocks] = useState({})
    const [activeClickBlockId, setActiveClickBlockId] = useState(null);
    const activeClickBlock = blocks.find(b => b.id === activeClickBlockId);
    const [, setHighlightedCell] = useState(null)
    const [isAltHeld, setIsAltHeld] = useState(false)
    const [hoveredCell, setHoveredCell] = useState(null)
    const animationFrameRef = useRef(null)
    const [selectedTableIndex, setSelectedTableIndex] = useState(null)
    const [isTableSaved, setIsTableSaved] = useState(false)
    const [editingBlockId, setEditingBlockId] = useState(null)
    const [tempBlockName, setTempBlockName] = useState("")
    const [dragStartCell, setDragStartCell] = useState(null)
    const [dragOverCell, setDragOverCell] = useState(null)
    const [isDraggingVertical, setIsDraggingVertical] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [pendingDeleteIndex, setPendingDeleteIndex] = useState(null);
    const [isDraggingFile, setIsDraggingFile] = useState(false)
    const [isOverDropZone, setIsOverDropZone] = useState(false)
    const dropZoneRef = useRef(null)
    const [validationResult, setValidationResult] = useState(null)
    const [showOverlay, setShowOverlay] = useState(false)
    const [fileToImport, setFileToImport] = useState(null)
    const overlayTimerRef = useRef(null)
    const dropHandledRef = useRef(false);
    const [backendTimetables, setBackendTimetables] = useState([]);
    const [isDuplicate, setIsDuplicate] = useState(false);
    const [toast, setToast] = useState(null);
    const fileInputRef = useRef(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // New state for API integration
    const [isLoading, setIsLoading] = useState(false)
    const [saveStatus, setSaveStatus] = useState("")

    const loadTimetablesFromBackend = useCallback(async () => {
        try {
            setIsLoading(true)
            const backendTimetables = await timetableAPI.getAllTimetables();
            const fullTimetables = await Promise.all(
                backendTimetables.map(t => timetableAPI.getTimetable(t.id))
            );
            setBackendTimetables(fullTimetables); // ✅ This won't crash now
            const frontendTables = backendTimetables.map((backendTable) => {
                const converted = timetableAPI.convertFromBackend(backendTable)
                return converted.table
            })

            setTables(frontendTables)

            // If there are tables, load the previously selected one (or fallback to first)
            if (backendTimetables.length > 0) {
                const savedIndex = parseInt(localStorage.getItem("lastSelectedTimetableIndex"), 10)
                const validIndex =
                    !isNaN(savedIndex) && savedIndex >= 0 && savedIndex < backendTimetables.length
                        ? savedIndex
                        : 0

                await loadTimetableData(backendTimetables[validIndex].id, validIndex)
            }
        } catch (error) {
            console.error("Failed to load timetables:", error)
            setSaveStatus("Failed to load timetables")
        } finally {
            setIsLoading(false)
        }
    }, [])

    // Load timetables from backend on component mount
    useEffect(() => {
        loadTimetablesFromBackend()
    }, [loadTimetablesFromBackend])

    const loadTimetableData = async (timetableId, tableIndex) => {
        try {
            const backendTable = await timetableAPI.getTimetable(timetableId)
            const converted = timetableAPI.convertFromBackend(backendTable)

            setCurrentTable(converted.table)
            setPlacedBlocks(converted.placedBlocks)
            setSelectedTableIndex(tableIndex)
            setIsTableSaved(true)

            // Extract unique blocks for the block creation area
            const uniqueBlocks = []
            const seenBlocks = new Set()

            Object.values(converted.placedBlocks).forEach((block) => {
                const blockKey = `${block.name}-${block.color}`
                if (!seenBlocks.has(blockKey)) {
                    seenBlocks.add(blockKey)
                    uniqueBlocks.push({
                        name: block.name,
                        color: block.color,
                        id: block.id,
                    })
                }
            })

            setBlocks(uniqueBlocks)
        } catch (error) {
            console.error("Failed to load timetable data:", error)
            setSaveStatus("Failed to load timetable data")
        }
    }

    const saveTimetableToBackend = async (tableIndex) => {
        try {
            setIsLoading(true)
            setSaveStatus("Saving...")

            const table = tables[tableIndex]

            // DEBUG: Log what we're about to save
            console.log("🚀 === SAVE OPERATION STARTING ===")
            console.log("🚀 Table to save:", table)
            console.log("🚀 Placed blocks to save:", placedBlocks)
            console.log("🚀 Number of placed blocks:", Object.keys(placedBlocks).length)

            // Ensure table has all required properties
            const safeTable = {
                ...table,
                startHour: table.startHour !== undefined ? table.startHour : 6,
                startMinute: table.startMinute !== undefined ? table.startMinute : 0,
                endHour: table.endHour !== undefined ? table.endHour : 18,
                endMinute: table.endMinute !== undefined ? table.endMinute : 0,
                interval: table.interval || 30,
                timezone: table.timezone !== undefined ? table.timezone : "UTC",
                is24Hour: table.is24Hour || false,
            }

            console.log("🚀 Safe table:", safeTable)

            let savedTable
            if (table.id) {
                // Update existing timetable
                console.log("🚀 Updating existing timetable with ID:", table.id)
                savedTable = await timetableAPI.updateTimetable(table.id, safeTable, placedBlocks);
                await loadTimetablesFromBackend();
            } else {
                // Create new timetable
                console.log("🚀 Creating new timetable")
                savedTable = await timetableAPI.createTimetable(safeTable, placedBlocks);
                await loadTimetablesFromBackend();
            }

            // Update the table with the backend ID
            setTables((prev) => {
                const updated = [...prev]
                updated[tableIndex] = { ...updated[tableIndex], id: savedTable.id, hasBeenSaved: true }
                return updated
            })

            console.log("🚀 Save operation completed successfully")
            setSaveStatus("Saved successfully!")
            setTimeout(() => setSaveStatus(""), 3000)
        } catch (error) {
            console.error("❌ Failed to save timetable:", error)
            setSaveStatus(`Failed to save: ${error.message}`)
            setTimeout(() => setSaveStatus(""), 5000)
        } finally {
            setIsLoading(false)
        }
    }

    const deleteTimetableFromBackend = async (tableIndex) => {
        if (isDeleting) return;
        setIsDeleting(true);

        try {
            const table = tables[tableIndex];
            if (table?.id) {
                await timetableAPI.deleteTimetable(table.id);
            }

            setTables((prev) => prev.filter((_, index) => index !== tableIndex));

            if (selectedTableIndex === tableIndex) {
                setSelectedTableIndex(null);
                setCurrentTable(null);
                setPlacedBlocks({});
                setIsTableSaved(false);
                setBlocks([]);
            }

            setSaveStatus("Timetable deleted successfully!");
            setTimeout(() => setSaveStatus(""), 3000);
        } catch (error) {
            console.error("Failed to delete timetable:", error);
            setSaveStatus("Failed to delete timetable");
            setTimeout(() => setSaveStatus(""), 5000);
        } finally {
            setIsDeleting(false);
        }
    };

    const isInvalidTimeRange = (table) => {
        const start = table.startHour * 60 + table.startMinute
        const end = table.endHour * 60 + table.endMinute
        return end <= start
    }

    const updateHoveredCell = (row, col) => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current)
        }
        animationFrameRef.current = requestAnimationFrame(() => {
            setHoveredCell({ row, col })
        })
    }

    function Button() {
        const newIndex = tables.length
        const newTable = {
            name: `Schedule ${newIndex + 1}`,
            startHour: 6,
            startMinute: 30,
            endHour: 18,
            endMinute: 0,
            interval: 30,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            is24Hour: false,
            hasBeenSaved: false,
        }
        setTables([...tables, newTable])
        setCurrentTable(newTable)
        setIsEditing(true)
        setExpandedIndex(newIndex)
        setSelectedTableIndex(newIndex)
        setSearchTerm("")
        setIsTableSaved(false)
        setPlacedBlocks({})
        setBlocks([])
    }

    async function TableClick(index) {
        const table = tables[index]
        if (table.hasBeenSaved && table.id) {
            // Load data from backend
            await loadTimetableData(table.id, index)
            setExpandedIndex(index)
        } else {
            setExpandedIndex((prev) => (prev === index ? null : index))
        }
        setIsEditing(true)
        setSelectedTableIndex(index)
        localStorage.setItem("lastSelectedTimetableIndex", index);
    }

    const handleFieldChange = (index, field, value) => {
        setTables((prev) => {
            const updated = [...prev]
            updated[index] = { ...updated[index], [field]: value }
            return updated
        })

        // Update currentTable if it's the selected table
        if (index === selectedTableIndex) {
            setCurrentTable((prev) => ({ ...prev, [field]: value }))
        }
    }

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.altKey && !isAltHeld) {
                if (e.code === "AltLeft" || e.code === "AltRight") {
                    e.preventDefault()
                }
                setIsAltHeld(true)
            }
        }

        const handleKeyUp = (e) => {
            if (!e.altKey && isAltHeld) {
                setIsAltHeld(false)
                setHoveredCell(null)
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        window.addEventListener("keyup", handleKeyUp)

        return () => {
            window.removeEventListener("keydown", handleKeyDown)
            window.removeEventListener("keyup", handleKeyUp)
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current)
            }
        }
    }, [isAltHeld])

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === "Escape") {
                setIsDraggingVertical(false)
                setDragStartCell(null)
                setDragOverCell(null)
            }
        }
        window.addEventListener("keydown", handleEscape)
        return () => window.removeEventListener("keydown", handleEscape)
    }, [])

    function TimePicker({
        label,
        hour,
        minute,
        is24Hour,
        isEndTime = false,
        onHourChange,
        onMinuteChange,
        onPeriodChange,
    }) {
        return (
            <>
                <label>{label}</label>
                <div className="time_selecter">
                    <select
                        className="time_select"
                        value={is24Hour ? hour : hour % 12 || 12}
                        onChange={(e) => {
                            const newHour = parseInt(e.target.value, 10);
                            const adjusted = is24Hour
                                ? newHour
                                : hour >= 12
                                    ? (newHour % 12) + 12
                                    : newHour % 12;
                            onHourChange(adjusted);
                        }}
                    >
                        {is24Hour
                            ? Array.from({ length: 24 }, (_, i) => (
                                <option key={i} value={i}>
                                    {i.toString().padStart(2, "0")}
                                </option>
                            ))
                            : Array.from(
                                { length: isEndTime ? 11 : 12 },
                                (_, i) => {
                                    const hour12 = i + 1; // 1 to 11 or 1 to 12
                                    return (
                                        <option key={hour12} value={hour12}>
                                            {hour12}
                                        </option>
                                    );
                                }
                            )}
                    </select>

                    <select
                        className="time_select"
                        value={minute}
                        onChange={(e) => onMinuteChange(parseInt(e.target.value, 10))}
                    >
                        {Array.from({ length: 60 }, (_, i) => (
                            <option key={i} value={i}>
                                {i.toString().padStart(2, "0")}
                            </option>
                        ))}
                    </select>

                    {!is24Hour && (
                        <select
                            className="time_select"
                            value={hour >= 12 ? "PM" : "AM"}
                            onChange={(e) => {
                                const isPM = e.target.value === "PM";
                                const baseHour = hour % 12;
                                onPeriodChange(isPM ? baseHour + 12 : baseHour);
                            }}
                        >
                            <option value="AM">AM</option>
                            <option value="PM">PM</option>
                        </select>
                    )}
                </div>
            </>
        );
    }
    function TimeInterval({ label, selectedInterval, onIntervalChange }) {
        const intervals = [15, 30, 60, 120];

        return (
            <>
                <label>{label}</label>
                <div className="interval_selecter">
                    <select
                        className="interval_select"
                        value={selectedInterval}
                        onChange={(e) => onIntervalChange(Number.parseInt(e.target.value, 10))}
                    >
                        {intervals.map((interval) => (
                            <option key={interval} value={interval}>
                                {interval} {interval === 1 ? 'minute' : 'minutes'}
                            </option>
                        ))}
                    </select>
                </div>
            </>
        );
    }
    function DeleteTable() {
        return (
            alert("Delete Table")
        );
    }
    function getNowInTableTimezone(table) {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat("en-US", {
            timeZone: table.timezone,
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
            weekday: "short",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

        const parts = formatter.formatToParts(now);
        const hour = parseInt(parts.find(p => p.type === "hour")?.value || "0");
        const minute = parseInt(parts.find(p => p.type === "minute")?.value || "0");
        const weekday = now.toLocaleDateString("en-US", { timeZone: table.timezone, weekday: "short" });

        const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
        return {
            hour,
            minute,
            dayIndex: dayMap[weekday]
        };
    }

    function getCurrentActivityName() {
        if (!currentTable || !placedBlocks) return null;

        const { hour, minute, dayIndex } = getNowInTableTimezone(currentTable);

        const startMinutes = currentTable.startHour * 60 + currentTable.startMinute;
        const currentMinutes = hour * 60 + minute;
        const interval = currentTable.interval;

        const rowIndex = Math.floor((currentMinutes - startMinutes) / interval);

        const key = `${rowIndex}-${dayIndex}`;
        const block = placedBlocks[key];
        return block?.name ?? "Empty Schedule";
    }
    /*Timezone updater header*/
    function getTimezoneOffsetInfo(timeZone) {
        const now = new Date();
        const match = now
            .toLocaleString("en-US", { timeZone, timeZoneName: "short" })
            .match(/GMT([+-]\d{2})(?::(\d{2}))?/);

        if (!match) return { offset: 0, label: timeZone };

        const [hours, minutes] = match.slice(1).map((val) => parseInt(val || "0"));
        const totalOffset = (hours * 60 + minutes) * (hours < 0 ? -1 : 1);

        return {
            offset: totalOffset / 60,
            label: timeZone,
        };
    }

    useEffect(() => {
        if (!currentTable || !currentTable.timezone) return;

        function updateTime() {
            const now = new Date();
            const formatter = new Intl.DateTimeFormat("en-US", {
                timeZone: currentTable.timezone,
                hour: "2-digit",
                minute: "2-digit",
                hour12: !currentTable.is24Hour,
            });

            setCurrentTime(formatter.format(now));

            // Use the helper to get offset info
            const tzInfo = getTimezoneOffsetInfo(currentTable.timezone);
            setTimezoneInfo(tzInfo);
        }

        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, [currentTable]);

    const colorChangeTimers = useRef({});
    const handleColorChange = (id, newColor) => {
        if (colorChangeTimers.current[id]) {
            clearTimeout(colorChangeTimers.current[id]);
        }

        colorChangeTimers.current[id] = setTimeout(() => {
            setBlocks(prevBlocks =>
                prevBlocks.map(block =>
                    block.id === id ? { ...block, color: newColor } : block
                )
            );

            setPlacedBlocks(prevPlaced => {
                const updated = { ...prevPlaced };
                for (const key in updated) {
                    if (updated[key]?.id === id) {
                        updated[key] = { ...updated[key], color: newColor };
                    }
                }
                return updated;
            });

            delete colorChangeTimers.current[id];
        }, 150);
    };
    useEffect(() => {
        return () => {
            Object.values(colorChangeTimers.current).forEach(timer => clearTimeout(timer));
        };
    }, []);

    function isColorLight(color) {
        if (!color) return true;

        let r, g, b;

        if (color.startsWith("#")) {
            const hex = color.slice(1);
            if (hex.length === 3) {
                r = parseInt(hex[0] + hex[0], 16);
                g = parseInt(hex[1] + hex[1], 16);
                b = parseInt(hex[2] + hex[2], 16);
            } else if (hex.length === 6) {
                r = parseInt(hex.substr(0, 2), 16);
                g = parseInt(hex.substr(2, 2), 16);
                b = parseInt(hex.substr(4, 2), 16);
            }
        }

        else if (color.startsWith("rgb")) {
            const rgbValues = color.match(/\d+/g);
            if (rgbValues && rgbValues.length >= 3) {
                r = parseInt(rgbValues[0], 10);
                g = parseInt(rgbValues[1], 10);
                b = parseInt(rgbValues[2], 10);
            }
        }

        if (r == null || g == null || b == null) return true;

        const brightness = (r * 299 + g * 587 + b * 114) / 1000;

        return brightness > 180;
    }

    function isDuplicateName(name, currentIndex) {
        const lowerName = name.trim().toLowerCase();
        return tables.some((t, i) => i !== currentIndex && t.name.trim().toLowerCase() === lowerName);
    }
    const generateExportMetadata = (table, placedBlocks) => ({
        type: "WebSchedTimetable",
        version: 1,
        exportedAt: new Date().toISOString(),
        table,
        placedBlocks
    })

    function ExportFAB({ tables, selectedTableIndex }) {
        const [open, setOpen] = useState(false)

        const getFileName = () => {
            return tables?.[selectedTableIndex]?.name?.replace(/\s+/g, " ") || "timetable"
        }

        const exportAsImage = async () => {
            const tableEl = document.querySelector(".weekly_table")
            if (!tableEl) return

            const removeButtons = tableEl.querySelectorAll(".remove-button")
            const rowHighlights = tableEl.querySelectorAll(".row-highlight-overlay")
            removeButtons.forEach((btn) => (btn.style.display = "none"))
            rowHighlights.forEach((overlay) => (overlay.style.display = "none"))

            try {
                const canvas = await html2canvas(tableEl, {
                    scale: 2,
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: "#0f172a",
                })

                const dataURL = canvas.toDataURL("image/png")
                const binary = atob(dataURL.split(",")[1])
                const byteArray = new Uint8Array(binary.length)
                for (let i = 0; i < binary.length; i++) {
                    byteArray[i] = binary.charCodeAt(i)
                }

                const chunks = extractChunks(byteArray)
                const metadata = generateExportMetadata(tables[selectedTableIndex], placedBlocks)

                // Manual tEXt chunk creator (no external dependency)
                const createTextChunk = (keyword, text) => {
                    const keywordBytes = new TextEncoder().encode(keyword)
                    const nullSeparator = new Uint8Array([0])
                    const textBytes = new TextEncoder().encode(text)

                    const data = new Uint8Array(keywordBytes.length + 1 + textBytes.length)
                    data.set(keywordBytes, 0)
                    data.set(nullSeparator, keywordBytes.length)
                    data.set(textBytes, keywordBytes.length + 1)

                    return {
                        name: "tEXt",
                        data,
                    }
                }
                const textChunk = createTextChunk("sched-meta", JSON.stringify(metadata))

                const newChunks = [...chunks.slice(0, -1), textChunk, chunks[chunks.length - 1]]
                const encoded = encodeChunks(newChunks)

                const blob = new Blob([encoded], { type: "image/png" })
                const link = document.createElement("a")
                link.href = URL.createObjectURL(blob)
                link.download = `${getFileName()}.png`
                link.click()
            } finally {
                removeButtons.forEach((btn) => (btn.style.display = ""))
                rowHighlights.forEach((overlay) => (overlay.style.display = ""))
                setOpen(false)
            }
        }

        const exportAsPDF = async () => {
            const tableEl = document.querySelector(".weekly_table")
            if (!tableEl) return

            const removeButtons = tableEl.querySelectorAll(".remove-button")
            const rowHighlights = tableEl.querySelectorAll(".row-highlight-overlay")
            removeButtons.forEach((btn) => (btn.style.display = "none"))
            rowHighlights.forEach((overlay) => (overlay.style.display = "none"))

            try {
                const canvas = await html2canvas(tableEl, {
                    scale: 3,
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: "#0f172a",
                })

                const imgData = canvas.toDataURL("image/png")
                const metadata = generateExportMetadata(tables[selectedTableIndex], placedBlocks)

                const pdfDoc = await PDFDocument.create()
                const page = pdfDoc.addPage([canvas.width, canvas.height])
                const pngImage = await pdfDoc.embedPng(imgData)

                page.drawImage(pngImage, {
                    x: 0,
                    y: 0,
                    width: canvas.width,
                    height: canvas.height,
                })

                // ✅ Embed standard + custom metadata manually (works in pdf-lib v1.17.1)
                const metadataString = PDFString.of(JSON.stringify(metadata))

                const infoDictRef = pdfDoc.context.nextRef()
                const infoDictMap = pdfDoc.context.obj({
                    Title: PDFString.of(getFileName()),
                    Producer: PDFString.of("WebSched"),
                    CreationDate: PDFString.fromDate(new Date()),
                    Subject: PDFString.of("WebSched Export"),
                    Keywords: PDFString.of("WebSched, timetable, export"),
                    SchedMeta: metadataString, // ✅ Your invisible JSON metadata
                })

                pdfDoc.context.assign(infoDictRef, infoDictMap)
                pdfDoc.catalog.set(PDFName.of("Info"), infoDictRef)

                const pdfBytes = await pdfDoc.save()
                const blob = new Blob([pdfBytes], { type: "application/pdf" })

                const link = document.createElement("a")
                link.href = URL.createObjectURL(blob)
                link.download = `${getFileName()}.pdf`
                link.click()
            } finally {
                removeButtons.forEach((btn) => (btn.style.display = ""))
                rowHighlights.forEach((overlay) => (overlay.style.display = ""))
                setOpen(false)
            }
        }

        return (
            <div className={`fab_container ${open ? "open" : ""}`}>
                <button className="fab_main" onClick={() => setOpen(!open)}>
                    <img src={img.download || "/placeholder.svg"} alt="download" />
                </button>
                <div className="fab_actions">
                    <button className="fab_action" onClick={exportAsImage}>
                        PNG
                    </button>
                    <button className="fab_action" onClick={exportAsPDF}>
                        PDF
                    </button>
                </div>
            </div>
        )
    }

    async function checkFileForSchedMeta(file) {
        const fileType = file.type;

        if (fileType === "image/png") {
            try {
                const buffer = await file.arrayBuffer();
                const bytes = new Uint8Array(buffer);
                const chunks = extractChunks(bytes);
                const textChunk = chunks.find(
                    (chunk) =>
                        chunk.name === "tEXt" &&
                        new TextDecoder().decode(chunk.data).includes("sched-meta")
                );

                if (textChunk) {
                    const raw = new TextDecoder().decode(textChunk.data);
                    const json = raw.split("\x00")[1];
                    const parsed = JSON.parse(json);

                    if (
                        parsed.type === "WebSchedTimetable" &&
                        parsed.version === 1 &&
                        parsed.table &&
                        parsed.placedBlocks
                    ) {
                        return {
                            isValid: true,
                            fileType: "PNG",
                            timetable: parsed.table,
                            placedBlocks: parsed.placedBlocks,
                        };
                    }
                }

                showToast("No valid WebSched metadata found in PNG file.", "error");
                return {
                    isValid: false,
                    fileType: "PNG",
                };
            } catch (err) {
                showToast("Failed to process PNG:", err);
                showToast("Failed to read metadata from PNG file.", "error");
                return {
                    isValid: false,
                    fileType: "PNG",
                };
            }
        }

        if (fileType === "application/pdf" || file.name.endsWith(".pdf")) {
            try {
                const buffer = await file.arrayBuffer();
                const pdfDoc = await PDFDocument.load(buffer);

                const infoRef = pdfDoc.catalog.get(PDFName.of("Info"));
                if (!infoRef) {
                    showToast("PDF not recognized.", "error");
                    return { isValid: false, fileType: "PDF" };
                }

                const infoDict = pdfDoc.context.lookup(infoRef);
                const schedMetaRaw = infoDict.get(PDFName.of("SchedMeta"));

                if (!schedMetaRaw) {
                    showToast("[PDF] ❌ No /SchedMeta field found in Info dictionary.");
                    showToast("No WebSched metadata found in PDF.", "error");
                    return { isValid: false, fileType: "PDF" };
                }

                const rawString = schedMetaRaw.decodeText?.() || schedMetaRaw.value || "";
                const cleaned = rawString
                    .replace(/\\\)/g, ")")
                    .replace(/\\\(/g, "(")
                    .replace(/\\\\/g, "\\");

                console.log("[PDF] ✅ Raw SchedMeta metadata string:", cleaned);

                const parsed = JSON.parse(cleaned);
                console.log("[PDF] ✅ Parsed JSON:", parsed);

                if (
                    parsed.type === "WebSchedTimetable" &&
                    parsed.version === 1 &&
                    parsed.table &&
                    parsed.placedBlocks
                ) {
                    return {
                        isValid: true,
                        fileType: "PDF",
                        timetable: parsed.table,
                        placedBlocks: parsed.placedBlocks,
                    };
                } else {
                    showToast("[PDF] ❌ Metadata found but missing expected fields:", parsed);
                    showToast("Invalid WebSched metadata format in PDF.", "error");
                }

                return { isValid: false, fileType: "PDF" };
            } catch (err) {
                console.error("[PDF] ❌ Failed to parse metadata from PDF:", err);
                showToast("Failed to read metadata from PDF file.", "error");
                return { isValid: false, fileType: "PDF" };
            }
        }

        showToast("Unsupported file type. Only PNG or PDF allowed.", "error");
        return {
            isValid: false,
            fileType: "Unsupported",
        };
    }

    useEffect(() => {
        let dragCounter = 0;

        const handleDragEnter = (e) => {
            if (e.dataTransfer?.items?.length > 0) {
                dragCounter++;
                setIsDraggingFile(true);
                console.log("[Global] Dragging started (dragCounter:", dragCounter, ")");
            }
        };

        const handleDragLeave = (e) => {
            dragCounter--;
            console.log("[Global] Dragging left (dragCounter:", dragCounter, ")");
            if (dragCounter <= 0) {
                setIsDraggingFile(false);
                setIsOverDropZone(false);
                console.log("[Global] Dragging ended");
            }
        };

        const handleDrop = (e) => {
            e.preventDefault();

            if (dropHandledRef.current) {
                console.log("[Global] Drop already handled by DropZone — skipping");
                dropHandledRef.current = false;
                return;
            }

            const dropTarget = e.target;
            console.log("[Global] Drop event fired");
            console.log("Drop target:", dropTarget);

            if (
                dropZoneRef.current &&
                (dropZoneRef.current === dropTarget || dropZoneRef.current.contains(dropTarget))
            ) {
                console.log("[Global] Drop inside drop zone — skipping global handler");
                return;
            }

            console.log("[Global] Drop outside drop zone — resetting states");
            setIsDraggingFile(false);
            setIsOverDropZone(false);
            dragCounter = 0;
        };

        window.addEventListener("dragenter", handleDragEnter);
        window.addEventListener("dragleave", handleDragLeave);
        window.addEventListener("drop", handleDrop);

        return () => {
            window.removeEventListener("dragenter", handleDragEnter);
            window.removeEventListener("dragleave", handleDragLeave);
            window.removeEventListener("drop", handleDrop);
        };
    }, []);
    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            handleValidImport(file);
        }
    };
    const handleValidImport = async (file) => {
        try {
            console.log("/INITIATING IMPORT/")
            if (!file) {
                showToast("[Import] No file provided");
                return;
            }

            console.log("[Import] Starting import for file:", file.name);

            const { isValid, timetable, placedBlocks } = await checkFileForSchedMeta(file);

            if (!isValid) {
                showToast("[Imported File] Invalid!, cannot import.", "error");
                return;
            }

            // Always fetch backend timetables to ensure latest names
            await loadTimetablesFromBackend();
            const updatedTimetables = await timetableAPI.getAllTimetables();
            const existingNames = updatedTimetables.map(t => t.table_name);

            // 🎲 Generate unique name like "<Current Name>_123456"
            const getBaseName = (filename) => {
                // Remove file extension if present
                return filename.replace(/\.[^/.]+$/, "");
            };

            // Then inside handleValidImport:
            const baseName = getBaseName(file.name);
            let randomName;
            let tries = 0;

            do {
                const digits = Math.floor(100000 + Math.random() * 900000);
                randomName = `${baseName}_${digits}`;
                tries++;
            } while (existingNames.includes(randomName) && tries < 50);

            if (tries >= 50) {
                throw new Error("Failed to generate a unique name after 50 attempts.");
            }

            console.log("[Import] Generated unique name:", randomName);

            // Ensure defaults
            const safeTable = {
                ...timetable,
                name: randomName,
                startHour: timetable.startHour ?? 6,
                startMinute: timetable.startMinute ?? 0,
                endHour: timetable.endHour ?? 18,
                endMinute: timetable.endMinute ?? 0,
                interval: timetable.interval ?? 30,
                timezone: timetable.timezone ?? "Asia/Manila",
                is24Hour: timetable.is24Hour ?? false,
            };

            console.log("[Import] Final timetable to save:", safeTable);
            console.log("[Import] Placed blocks to save:", placedBlocks);

            const result = await timetableAPI.createTimetable(safeTable, placedBlocks);
            console.log("[Import] ✅ Import successful. Saved as:", result);

            await loadTimetablesFromBackend();
            showToast("Timetable imported successfully!", "success");
        } catch (error) {
            console.error("❌ Import failed:", error);
            showToast("Failed to import timetable. See console for details.", "error");
        }
    };
    return (
        <div className="mysched_page">
            <Header />
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
            {/* Loading indicator */}
            {isLoading && (
                <div
                    style={{
                        position: "fixed",
                        top: "10px",
                        right: "10px",
                        background: "#007bff",
                        color: "white",
                        padding: "10px",
                        borderRadius: "5px",
                        zIndex: 1000,
                    }}
                >
                    Loading...
                </div>
            )}

            {/* Save status indicator */}
            {saveStatus && (
                <div
                    style={{
                        position: "fixed",
                        top: "50px",
                        right: "10px",
                        background: saveStatus.includes("Failed") ? "#dc3545" : "#28a745",
                        color: "white",
                        padding: "10px",
                        borderRadius: "5px",
                        zIndex: 1000,
                        maxWidth: "300px",
                        wordWrap: "break-word",
                    }}
                >
                    {saveStatus}
                </div>
            )}

            {/* Debug info */}
            <div
                style={{
                    position: "fixed",
                    bottom: "10px",
                    left: "10px",
                    background: "#333",
                    color: "white",
                    padding: "10px",
                    borderRadius: "5px",
                    fontSize: "12px",
                    zIndex: 1000,
                }}
            >
                <div>Placed Blocks: {Object.keys(placedBlocks).length}</div>
                <div>Available Blocks: {blocks.length}</div>
                <div>Selected Table: {selectedTableIndex !== null ? tables[selectedTableIndex]?.name : "None"}</div>
            </div>

            {/*Empty*/}
            <div className="mysched_page_container">
                {tables.length === 0 ? (
                    <div className="greeting_container">
                        <span>Empty Schedule? Create One Now!</span>
                        <button onClick={Button}>
                            <img src={img.download} alt="plus_sign"></img>Create New Table
                        </button>
                    </div>
                ) : (
                    <div className="created_container">
                        {" "}
                        {/*Created*/}
                        <div className="action_sched_header">
                            <div className="search_create">
                                <input
                                    className="search_input"
                                    text="text"
                                    placeholder="Search Schedules..."
                                    value={user_search_input}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                ></input>
                                <button onClick={Button} disabled={isEditing} title={isEditing ? "Finish editing first" : ""}>
                                    <img src={img.plus} alt="plus_sign"></img>Create New Table
                                </button>
                            </div>
                            <div className="action_display">
                                {isDraggingFile ? (
                                    // 👉 Drop zone UI ONLY
                                    <div className="drop_overlay_container">
                                        <div
                                            id="drop-zone"
                                            ref={dropZoneRef}
                                            className={`drop_zone ${isOverDropZone ? "active" : ""}`}
                                            onDrop={async (e) => {
                                                e.preventDefault();
                                                setIsDraggingFile(false);
                                                setIsOverDropZone(false);

                                                const file = e.dataTransfer.files[0];
                                                if (!file) {
                                                    showToast("[DropZone] No file dropped");
                                                    setValidationResult(null);
                                                    setFileToImport(null);
                                                    setShowOverlay(true);
                                                    return;
                                                }

                                                console.log("[DropZone] File dropped:", file.name, file.type);

                                                const rawResult = await checkFileForSchedMeta(file);
                                                const result = { ...rawResult, name: file.name };
                                                console.log("[DropZone] Metadata check result:", result);

                                                if (result.timetable) {
                                                    console.log("[DropZone] Parsed Timetable:", result.timetable);
                                                }

                                                // 🔄 Ensure backend timetables are loaded
                                                if (backendTimetables.length === 0) {
                                                    console.log("[DropZone] Loading backend timetables...");
                                                    await loadTimetablesFromBackend();
                                                }

                                                // 🔍 Perform inline duplicate comparison
                                                console.log("[DropZone] Checking for duplicate...");

                                                const convertedTimetables = backendTimetables.map((t, i) => {
                                                    const converted = timetableAPI.convertFromBackend(t);
                                                    console.log(`🧪 Backend timetable #${i + 1}:`, converted.table);
                                                    console.log("Placed blocks:", converted.placedBlocks);
                                                    return converted;
                                                });

                                                const normalizedImported = JSON.stringify(
                                                    Object.entries(result.placedBlocks || {})
                                                        .map(([key, block]) => [key, { name: block.name?.trim(), color: block.color?.toLowerCase() }])
                                                        .sort(([aKey], [bKey]) => aKey.localeCompare(bKey))
                                                );

                                                let foundMatch = false;

                                                convertedTimetables.forEach((tt, index) => {
                                                    const normalizedExisting = JSON.stringify(
                                                        Object.entries(tt.placedBlocks || {})
                                                            .map(([key, block]) => [key, { name: block.name?.trim(), color: block.color?.toLowerCase() }])
                                                            .sort(([aKey], [bKey]) => aKey.localeCompare(bKey))
                                                    );

                                                    const sameBlocks = normalizedExisting === normalizedImported;
                                                    const sameSettings =
                                                        result.timetable.startHour === tt.table.startHour &&
                                                        result.timetable.startMinute === tt.table.startMinute &&
                                                        result.timetable.endHour === tt.table.endHour &&
                                                        result.timetable.endMinute === tt.table.endMinute &&
                                                        result.timetable.interval === tt.table.interval &&
                                                        result.timetable.timezone === tt.table.timezone &&
                                                        result.timetable.is24Hour === tt.table.is24Hour;

                                                    console.log(`🔍 Comparing to timetable #${index + 1} [${tt.table.name}]`);
                                                    console.log(` - Blocks Match: ${sameBlocks ? "✅ YES" : "❌ NO"}`);
                                                    console.log(` - Settings Match: ${sameSettings ? "✅ YES" : "❌ NO"}`);

                                                    if (sameBlocks && sameSettings) {
                                                        foundMatch = true;
                                                        console.log(`🎯 Match found!`);
                                                    } else {
                                                        console.log("   → Imported blocks:", normalizedImported);
                                                        console.log("   → Existing blocks:", normalizedExisting);
                                                    }
                                                });

                                                setIsDuplicate(foundMatch);
                                                console.log("[DropZone] Duplicate?", foundMatch);

                                                // 🧾 Save result + file
                                                setValidationResult(result);
                                                setFileToImport(result.isValid ? file : null);
                                                setShowOverlay(true);

                                                // ⏳ Auto-hide invalid files after 3s
                                                if (!result.isValid) {
                                                    clearTimeout(overlayTimerRef.current);
                                                    overlayTimerRef.current = setTimeout(() => {
                                                        setShowOverlay(false);
                                                        console.log("[DropZone] Overlay auto-dismissed");
                                                    }, 3000);
                                                }
                                            }}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDragEnter={() => setIsOverDropZone(true)}
                                            onDragLeave={() => setIsOverDropZone(false)}
                                        >
                                            <div className="drop_overlay">
                                                {isOverDropZone ? (
                                                    <p>⬇ Drop your PNG or PDF now</p>
                                                ) : (
                                                    <p>⬇ Drag PNG or PDF into the drop zone</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ) : showOverlay && validationResult ? (
                                    // 👉 Validation overlay ONLY
                                    <div className="drag_feedback_overlay">
                                        {validationResult?.isValid ? (
                                            isDuplicate ? (
                                                <div className="overlay_card warning">
                                                    <p>⚠️ File "<strong>{validationResult.name}</strong>" is a duplicate. Import anyway?</p>
                                                    <div className="overlay_actions">
                                                        <button onClick={() => {
                                                            handleValidImport(fileToImport);
                                                            setShowOverlay(false);
                                                        }}>✅ Import</button>
                                                        <button onClick={() => setShowOverlay(false)}>❌ Cancel</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="overlay_card success">
                                                    <p>📥 Import <strong>{validationResult.name}</strong>?</p>
                                                    <div className="overlay_actions">
                                                        <button onClick={() => {
                                                            handleValidImport(fileToImport);
                                                            setShowOverlay(false);
                                                        }}>✅ Import</button>
                                                        <button onClick={() => setShowOverlay(false)}>❌ Cancel</button>
                                                    </div>
                                                </div>
                                            )
                                        ) : (
                                            <div className="overlay_card error">
                                                <p>❌ Invalid file</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    // 👉 Default view
                                    <>
                                        <span className="table_current time">
                                            Local Time: [<p className="clock_value">{currentTime}</p>] [
                                            UTC{timezoneInfo.offset >= 0 ? "+" : ""}
                                            {timezoneInfo.offset} - {timezoneInfo.label}]
                                        </span>

                                        <span className="table_current time">
                                            Current Activity: [<p>{getCurrentActivityName()}</p>]
                                        </span>

                                        <div className="actions_container">
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                accept=".png,.pdf"
                                                style={{ display: "none" }}
                                                onChange={handleFileSelect}
                                            />

                                            <button onClick={() => fileInputRef.current?.click()} className="edit_table">
                                                <img src={img.import_file} alt="import" />
                                            </button>
                                            <button
                                                className="edit_table"
                                                onClick={() => {
                                                    const newEditingState = !isEditing;
                                                    setIsEditing(newEditingState);

                                                    if (newEditingState && selectedTableIndex != null) {
                                                        console.log("expanding");
                                                        setExpandedIndex(selectedTableIndex);
                                                    } else {
                                                        console.log("Not editing so no expanding");
                                                        setExpandedIndex(null);
                                                    }
                                                }}
                                            >
                                                <img src={isEditing ? img.save : img.edit} alt="toggle_edit" />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="created_tables_container">
                            <div className="sidebar_container">
                                {isEditing && (
                                    <button
                                        className="cancel_edit_button"
                                        onClick={() => {
                                            setIsEditing(false)
                                            setExpandedIndex(null)
                                        }}
                                    >
                                        Cancel Editing
                                    </button>
                                )}
                                <div className="table_list_container">
                                    {filteredTables.map((table) => {
                                        const realIndex = tables.findIndex((t) => t.name === table.name);
                                        if (isEditing && realIndex !== expandedIndex) return null;
                                        return (
                                            <div key={realIndex} className="table_list_item" title={table.name}>
                                                <div className="table_name_del">
                                                    <button
                                                        id={`table-${realIndex}`}
                                                        onClick={() => TableClick(realIndex)}
                                                        disabled={isEditing}
                                                        title={isEditing ? "Finish editing first" : ""}
                                                        className={selectedTableIndex === realIndex ? "active_table_button" : "inactive_table_button"}
                                                    >
                                                        {table.name}
                                                    </button>
                                                    <button
                                                        className={selectedTableIndex === realIndex ? "active_delete_button" : "inactive_delete_button"}
                                                        onClick={() => {
                                                            setPendingDeleteIndex(realIndex);
                                                            setShowDeleteModal(true);
                                                        }}
                                                        disabled={isEditing}
                                                        title={isEditing ? "Finish editing first" : "Delete table"}
                                                    >
                                                        &times;
                                                    </button>
                                                </div>

                                                {isEditing && expandedIndex === realIndex && (
                                                    <div className="table_accordion_content">
                                                        <div className="setting_container" id="setting_row">
                                                            <label className="setting_label">Title:</label>
                                                            {editingNameIndex === realIndex ? (
                                                                <input
                                                                    type="text"
                                                                    className={`editable_table_input ${!tempTableName.trim() || isDuplicateName(tempTableName, realIndex) ? "input_error" : ""}`}
                                                                    value={tempTableName}
                                                                    autoFocus
                                                                    onChange={(e) => setTempTableName(e.target.value)}
                                                                    onBlur={() => {
                                                                        if (tempTableName.trim() && !isDuplicateName(tempTableName, realIndex)) {
                                                                            handleFieldChange(realIndex, "name", tempTableName.trim());
                                                                        } else {
                                                                            setTempTableName(tables[realIndex].name);
                                                                        }
                                                                        setEditingNameIndex(null);
                                                                    }}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === "Enter") {
                                                                            if (tempTableName.trim() && !isDuplicateName(tempTableName, realIndex)) {
                                                                                handleFieldChange(realIndex, "name", tempTableName.trim());
                                                                            } else {
                                                                                setTempTableName(tables[realIndex].name);
                                                                            }
                                                                            setEditingNameIndex(null);
                                                                        } else if (e.key === "Escape") {
                                                                            setTempTableName(tables[realIndex].name);
                                                                            setEditingNameIndex(null);
                                                                        }
                                                                    }}
                                                                />
                                                            ) : (
                                                                <div
                                                                    className="table_name_display"
                                                                    onClick={() => {
                                                                        setEditingNameIndex(realIndex);
                                                                        setTempTableName(table.name);
                                                                    }}
                                                                    title={table.name || "Click to edit name"}
                                                                >
                                                                    {table.name || "(No Name)"}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="setting_container" id="setting_row">
                                                            <label className="setting_label">Timezone:</label>
                                                            <select
                                                                className="setting_select"
                                                                value={table.timezone}
                                                                onChange={(e) => handleFieldChange(realIndex, "timezone", e.target.value)}
                                                            >
                                                                {[
                                                                    "Asia/Manila",
                                                                    "Asia/Tokyo",
                                                                    "Asia/Shanghai",
                                                                    "Asia/Dubai",
                                                                    "Europe/London",
                                                                    "Europe/Paris",
                                                                    "Europe/Berlin",
                                                                    "America/New_York",
                                                                    "America/Chicago",
                                                                    "America/Los_Angeles",
                                                                    "America/Sao_Paulo",
                                                                    "Australia/Sydney",
                                                                    "Australia/Perth",
                                                                    "Africa/Johannesburg",
                                                                    "Pacific/Auckland",
                                                                ].map((tz) => (
                                                                    <option key={tz} value={tz}>
                                                                        {tz}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>

                                                        <div className="setting_container" id="setting_row">
                                                            <label className="setting_label">Start Time:</label>
                                                            <div className="time_select_wrapper">
                                                                <TimePicker
                                                                    hour={table.startHour}
                                                                    minute={table.startMinute}
                                                                    is24Hour={table.is24Hour}
                                                                    onHourChange={(h) => handleFieldChange(realIndex, "startHour", h)}
                                                                    onMinuteChange={(m) => handleFieldChange(realIndex, "startMinute", m)}
                                                                    onPeriodChange={(h) => handleFieldChange(realIndex, "startHour", h)}
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="setting_container" id="setting_row">
                                                            <label className="setting_label">End Time:</label>
                                                            <div className="time_select_wrapper">
                                                                <TimePicker
                                                                    hour={table.endHour}
                                                                    minute={table.endMinute}
                                                                    is24Hour={table.is24Hour}
                                                                    isEndTime={true}
                                                                    onHourChange={(h) => handleFieldChange(realIndex, "endHour", h)}
                                                                    onMinuteChange={(m) => handleFieldChange(realIndex, "endMinute", m)}
                                                                    onPeriodChange={(h) => handleFieldChange(realIndex, "endHour", h)}
                                                                />
                                                            </div>
                                                        </div>


                                                        <div className="setting_container" id="setting_row">
                                                            <label className="setting_label">Select Time Interval:</label>
                                                            <div className="interval_time_picker">
                                                                <TimeInterval
                                                                    selectedInterval={table.interval}
                                                                    onIntervalChange={(newInterval) =>
                                                                        handleFieldChange(realIndex, "interval", newInterval)
                                                                    }
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="setting_container" id="setting_row">
                                                            <label className="setting_label">
                                                                24-Hour Format:
                                                            </label>
                                                            <label className="switch_toggle">
                                                                <input
                                                                    type="checkbox"
                                                                    id={`toggle-24h-${realIndex}`}
                                                                    checked={table.is24Hour}
                                                                    onChange={(e) =>
                                                                        handleFieldChange(realIndex, "is24Hour", e.target.checked)
                                                                    }
                                                                />
                                                                <span className="slider"></span>
                                                            </label>
                                                        </div>
                                                        {table.hasBeenSaved && (
                                                            <div className="setting_container">
                                                                <label>Block Name:</label>
                                                                <div className="create_block_section">
                                                                    <div className="name_block_color_container">
                                                                        <input
                                                                            type="text"
                                                                            className="block_name_input"
                                                                            value={newBlockName}
                                                                            onChange={(e) => setNewBlockName(e.target.value)}
                                                                        />
                                                                        <input
                                                                            type="color"
                                                                            className="block_color_picker"
                                                                            defaultValue="#00ccff"
                                                                            onInput={(e) => {
                                                                                newBlockColorRef.current = e.target.value;
                                                                            }}
                                                                        />
                                                                    </div>

                                                                    <button
                                                                        className="add_block_button"
                                                                        disabled={isInvalidTimeRange(table)}
                                                                        title={isInvalidTimeRange(table) ? "Invalid time range: End time must be after start time." : ""}
                                                                        onClick={() => {
                                                                            if (!newBlockName.trim()) return;
                                                                            const blockId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                                                                            const newBlock = { name: newBlockName, color: newBlockColorRef.current, id: blockId };
                                                                            console.log("🧩 Adding new block:", newBlock);
                                                                            setBlocks([...blocks, newBlock]);
                                                                            setNewBlockName("");
                                                                        }}
                                                                    >
                                                                        Add Block
                                                                    </button>

                                                                    <div className={`block_preview_area ${blocks.length === 0 ? "empty" : ""}`}>
                                                                        {blocks.length === 0 ? (
                                                                            <div>No blocks yet. Add a block to get started.</div>
                                                                        ) : (
                                                                            blocks.map((block, i) => (
                                                                                <div
                                                                                    key={i}
                                                                                    className="draggable_block"
                                                                                    draggable={activeClickBlockId === block.id}
                                                                                    onDragStart={(e) => {
                                                                                        if (activeClickBlockId === block.id) {
                                                                                            e.dataTransfer.setData("block", JSON.stringify(block));
                                                                                        } else {
                                                                                            e.preventDefault();
                                                                                        }
                                                                                    }}
                                                                                >
                                                                                    <div className="block_container">
                                                                                        <div
                                                                                            className="block_inner_left"
                                                                                            onClick={() => {
                                                                                                setBlocks((prev) => prev.filter((b) => b.id !== block.id));

                                                                                                setPlacedBlocks((prev) => {
                                                                                                    const updated = { ...prev };
                                                                                                    for (const key in updated) {
                                                                                                        if (updated[key]?.id === block.id) {
                                                                                                            delete updated[key];
                                                                                                        }
                                                                                                    }
                                                                                                    return updated;
                                                                                                });

                                                                                                if (activeClickBlockId === block.id) {
                                                                                                    setActiveClickBlockId(null);
                                                                                                }
                                                                                            }}
                                                                                            title={`Delete "${block.name}"`}
                                                                                        >
                                                                                            &times;
                                                                                        </div>
                                                                                        <div
                                                                                            className="block_inner_middle"
                                                                                            title={block.name}
                                                                                            style={{
                                                                                                backgroundColor: block.color,
                                                                                                color: isColorLight(block.color) ? "#111" : "#fff"
                                                                                            }}
                                                                                        >
                                                                                            {editingBlockId === block.id ? (
                                                                                                <input
                                                                                                    type="text"
                                                                                                    value={tempBlockName}
                                                                                                    onChange={(e) => setTempBlockName(e.target.value)}
                                                                                                    onKeyDown={(e) => {
                                                                                                        if (e.key === "Enter") {
                                                                                                            const newName = tempBlockName.trim();
                                                                                                            if (newName) {
                                                                                                                setBlocks((prev) =>
                                                                                                                    prev.map((b) => (b.id === block.id ? { ...b, name: newName } : b))
                                                                                                                );
                                                                                                                setPlacedBlocks((prev) => {
                                                                                                                    const updated = { ...prev };
                                                                                                                    for (const key in updated) {
                                                                                                                        if (updated[key]?.id === block.id) {
                                                                                                                            updated[key] = { ...updated[key], name: newName };
                                                                                                                        }
                                                                                                                    }
                                                                                                                    return updated;
                                                                                                                });
                                                                                                            }
                                                                                                            setEditingBlockId(null);
                                                                                                        } else if (e.key === "Escape") {
                                                                                                            setEditingBlockId(null);
                                                                                                        }
                                                                                                    }}
                                                                                                    onBlur={() => setEditingBlockId(null)}
                                                                                                    autoFocus
                                                                                                    className="block_edit_input"
                                                                                                />
                                                                                            ) : (
                                                                                                <span
                                                                                                    onClick={() => {
                                                                                                        setEditingBlockId(block.id);
                                                                                                        setTempBlockName(block.name);
                                                                                                    }}
                                                                                                    className="block_name_label"
                                                                                                >
                                                                                                    {block.name}
                                                                                                </span>
                                                                                            )}
                                                                                            <label className="draggable_multi-select">
                                                                                                <input
                                                                                                    type="checkbox"
                                                                                                    checked={activeClickBlockId === block.id}
                                                                                                    onChange={(e) => {
                                                                                                        if (e.target.checked) {
                                                                                                            setActiveClickBlockId(block.id);
                                                                                                        } else {
                                                                                                            setActiveClickBlockId(null);
                                                                                                        }
                                                                                                    }}
                                                                                                />
                                                                                                <span className="checkmark">Click to Place/Drag</span>
                                                                                            </label>
                                                                                        </div>
                                                                                        <div className="block_inner_right">
                                                                                            <input
                                                                                                type="color"
                                                                                                value={block.color}
                                                                                                onInput={(e) => handleColorChange(block.id, e.target.value)}
                                                                                                className="color_picker_input"
                                                                                                title="Change Block Color"
                                                                                            />
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            ))
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                        {/* Updated Save Button */}
                                                        {!table.hasBeenSaved && (
                                                            <button
                                                                className={`save_button_db ${isLoading ? "saving" : ""}`}
                                                                onClick={async () => {
                                                                    await saveTimetableToBackend(realIndex);
                                                                    setIsEditing(false);
                                                                    setExpandedIndex(null);
                                                                    setIsTableSaved(true);
                                                                    setSelectedTableIndex(realIndex);
                                                                }}
                                                                disabled={isLoading || isInvalidTimeRange(table)}
                                                                title={
                                                                    isInvalidTimeRange(table)
                                                                        ? "Invalid time range: End time must be after start time."
                                                                        : ""
                                                                }
                                                            >
                                                                {isLoading ? "Saving..." : "Save to Database"}
                                                            </button>
                                                        )}

                                                        {table.hasBeenSaved && (
                                                            <>
                                                                <button
                                                                    className="save_button_db"
                                                                    onClick={async () => {
                                                                        await saveTimetableToBackend(realIndex);
                                                                    }}
                                                                    disabled={isLoading}
                                                                >
                                                                    {isLoading ? "Updating..." : "Update Database"}
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                {showDeleteModal && (
                                    <div className="modal_overlay">
                                        <div className="modal_box">
                                            <h2>
                                                <span className="emoji">⚠️</span>
                                                <span className="gradient-text"> Confirm Deletion</span>
                                            </h2>
                                            <p>
                                                Are you sure you want to delete <strong>"{tables[pendingDeleteIndex]?.name}"</strong>?<br />
                                                This action cannot be undone.
                                            </p>
                                            <div className="modal_actions">
                                                <button
                                                    className="confirm_btn"
                                                    disabled={isDeleting}
                                                    onClick={async () => {
                                                        await deleteTimetableFromBackend(pendingDeleteIndex);
                                                        setShowDeleteModal(false);
                                                        setPendingDeleteIndex(null);
                                                    }}
                                                >
                                                    {isDeleting ? "Deleting..." : "Yes, Delete"}
                                                </button>
                                                <button
                                                    className="cancel_btn"
                                                    disabled={isDeleting}
                                                    onClick={() => {
                                                        setShowDeleteModal(false);
                                                        setPendingDeleteIndex(null);
                                                    }}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="table_container">
                                {isTableSaved ? (
                                    <div className="table">
                                        <table className="weekly_table">
                                            <thead>
                                                <tr>
                                                    <th>Time</th>
                                                    {daysToShow.map((day, index) => (
                                                        <th key={index}>{day}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {currentTable &&
                                                    (() => {
                                                        const rows = []
                                                        const totalMinutes =
                                                            currentTable.endHour * 60 +
                                                            currentTable.endMinute -
                                                            (currentTable.startHour * 60 + currentTable.startMinute)
                                                        const intervalCount = totalMinutes / currentTable.interval
                                                        const renderedCells = {}
                                                        const startTotalMinutes = currentTable.startHour * 60 + currentTable.startMinute
                                                        const { hour: curHour, minute: curMinute, dayIndex: todayIndex } = getNowInTableTimezone(currentTable);
                                                        const currentTotalMinutes = curHour * 60 + curMinute
                                                        const startMinutes = currentTable.startHour * 60 + currentTable.startMinute
                                                        const endMinutes = currentTable.endHour * 60 + currentTable.endMinute
                                                        const nowIsValid = currentTotalMinutes >= startMinutes && currentTotalMinutes < endMinutes
                                                        const rowIndexNow = nowIsValid
                                                            ? Math.floor((currentTotalMinutes - startMinutes) / currentTable.interval)
                                                            : -1
                                                        for (let i = 0; i < intervalCount; i++) {
                                                            const currentMinutes = startTotalMinutes + i * currentTable.interval
                                                            const nextMinutes = currentMinutes + currentTable.interval

                                                            const formatTime = (minutes) => {
                                                                const hour = Math.floor(minutes / 60)
                                                                const minute = minutes % 60
                                                                if (currentTable.is24Hour) {
                                                                    return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
                                                                } else {
                                                                    const hour12 = hour % 12 || 12
                                                                    const period = hour < 12 ? "AM" : "PM"
                                                                    return `${hour12.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")} ${period}`
                                                                }
                                                            }

                                                            const label = `${formatTime(currentMinutes)} - ${formatTime(nextMinutes)}`
                                                            const isNowRow = i === rowIndexNow
                                                            rows.push(
                                                                <tr key={i}>
                                                                    <td>{label}</td>
                                                                    {daysToShow.map((_, dayIndex) => {
                                                                        const cellKey = `${i}-${dayIndex}`
                                                                        const currentBlock = placedBlocks[cellKey]
                                                                        const isNowCell = isNowRow && dayIndex === todayIndex

                                                                        if (renderedCells[cellKey]) return null

                                                                        if (!currentBlock) {
                                                                            return (
                                                                                <td
                                                                                    key={dayIndex}
                                                                                    className={isNowCell ? "current_time_cell" : ""}
                                                                                    onMouseDown={() => {
                                                                                        if (activeClickBlock) {
                                                                                            setDragStartCell({ row: i, col: dayIndex })
                                                                                            setDragOverCell({ row: i, col: dayIndex })
                                                                                            setIsDraggingVertical(true)
                                                                                        }
                                                                                    }}
                                                                                    onMouseEnter={() => {
                                                                                        if (isDraggingVertical && dragStartCell?.col === dayIndex) {
                                                                                            setDragOverCell({ row: i, col: dayIndex })
                                                                                        }
                                                                                    }}
                                                                                    onMouseUp={() => {
                                                                                        if (
                                                                                            isDraggingVertical &&
                                                                                            dragStartCell &&
                                                                                            dragOverCell &&
                                                                                            dragStartCell.col === dayIndex
                                                                                        ) {
                                                                                            const start = Math.min(dragStartCell.row, dragOverCell.row)
                                                                                            const end = Math.max(dragStartCell.row, dragOverCell.row)
                                                                                            const updates = {}
                                                                                            for (let r = start; r <= end; r++) {
                                                                                                const key = `${r}-${dayIndex}`
                                                                                                updates[key] = {
                                                                                                    ...activeClickBlock,
                                                                                                    id: activeClickBlock.id,
                                                                                                }
                                                                                            }
                                                                                            console.log("🧩 Release:", updates)
                                                                                            setPlacedBlocks((prev) => ({ ...prev, ...updates }))
                                                                                            setIsDraggingVertical(false)
                                                                                            setDragStartCell(null)
                                                                                            setDragOverCell(null)
                                                                                        }
                                                                                    }}
                                                                                    onClick={() => {
                                                                                        if (activeClickBlock) {
                                                                                            const updates = {}
                                                                                            updates[cellKey] = {
                                                                                                ...activeClickBlock,
                                                                                                id: activeClickBlock.id,
                                                                                            }
                                                                                            console.log("🧩 Coming in Hot:", updates)
                                                                                            setPlacedBlocks((prev) => ({ ...prev, ...updates }))
                                                                                        }
                                                                                    }}
                                                                                    onDragOver={(e) => e.preventDefault()}
                                                                                    onDrop={(e) => {
                                                                                        const rawData = e.dataTransfer.getData("block")
                                                                                        if (!rawData) return
                                                                                        const block = JSON.parse(rawData)
                                                                                        console.log("🧩 Dropping block:", block)
                                                                                        setPlacedBlocks((prev) => ({
                                                                                            ...prev,
                                                                                            [cellKey]: block,
                                                                                        }))
                                                                                    }}
                                                                                    style={{ cursor: activeClickBlock ? "pointer" : "default", position: "relative" }}
                                                                                >
                                                                                    {isDraggingVertical &&
                                                                                        dragStartCell &&
                                                                                        dragOverCell &&
                                                                                        dragStartCell.col === dayIndex &&
                                                                                        i >= Math.min(dragStartCell.row, dragOverCell.row) &&
                                                                                        i <= Math.max(dragStartCell.row, dragOverCell.row) && (
                                                                                            <div
                                                                                                className={`drag-preview-cell
                                                                                                ${i === Math.min(dragStartCell.row, dragOverCell.row) ? "preview-top" : ""}
                                                                                                ${i === Math.max(dragStartCell.row, dragOverCell.row) ? "preview-bottom" : ""}
                                                                                            `}
                                                                                                data-color={activeClickBlock?.color}
                                                                                            >
                                                                                                {i === Math.floor((dragStartCell.row + dragOverCell.row) / 2) && (
                                                                                                    <span className="drag_preview_label">
                                                                                                        Press ESC to cancel
                                                                                                    </span>
                                                                                                )}
                                                                                            </div>
                                                                                        )}
                                                                                </td>
                                                                            )
                                                                        }
                                                                        let rowSpan = 1
                                                                        for (let j = i + 1; j <= intervalCount; j++) {
                                                                            const nextKey = `${j}-${dayIndex}`
                                                                            if (placedBlocks[nextKey] && placedBlocks[nextKey].id === currentBlock.id) {
                                                                                rowSpan++
                                                                                renderedCells[nextKey] = true
                                                                            } else {
                                                                                break
                                                                            }
                                                                        }
                                                                        const isNowCellMerged = nowIsValid && dayIndex === todayIndex && i <= rowIndexNow && rowIndexNow < i + rowSpan
                                                                        return (
                                                                            <td
                                                                                key={dayIndex}
                                                                                rowSpan={rowSpan}
                                                                                className={`weekly_cell ${isNowCellMerged ? 'current_time_cell' : ''}`}
                                                                                onMouseMove={(e) => {
                                                                                    if (!isAltHeld) return
                                                                                    const rect = e.currentTarget.getBoundingClientRect()
                                                                                    const offsetY = e.clientY - rect.top
                                                                                    const perRowHeight = rect.height / rowSpan
                                                                                    const rowOffset = Math.floor(offsetY / perRowHeight)
                                                                                    const actualRowIndex = i + rowOffset
                                                                                    updateHoveredCell(actualRowIndex, dayIndex)
                                                                                }}
                                                                                onClick={(e) => {
                                                                                    const cell = e.currentTarget
                                                                                    const rect = cell.getBoundingClientRect()
                                                                                    const offsetY = e.clientY - rect.top
                                                                                    const perRowHeight = rect.height / rowSpan
                                                                                    const rowOffset = Math.floor(offsetY / perRowHeight)
                                                                                    const actualRowIndex = i + rowOffset

                                                                                    setHighlightedCell({ row: actualRowIndex, col: dayIndex })
                                                                                    if (e.altKey) {
                                                                                        const keyToRemove = `${actualRowIndex}-${dayIndex}`
                                                                                        setPlacedBlocks((prev) => {
                                                                                            const updated = { ...prev }
                                                                                            delete updated[keyToRemove]
                                                                                            return updated
                                                                                        })
                                                                                    }
                                                                                }}
                                                                                onContextMenu={(e) => {
                                                                                    e.preventDefault()
                                                                                    const cell = e.currentTarget
                                                                                    const rect = cell.getBoundingClientRect()
                                                                                    const offsetY = e.clientY - rect.top
                                                                                    const perRowHeight = rect.height / rowSpan
                                                                                    const rowOffset = Math.floor(offsetY / perRowHeight)
                                                                                    const actualRowIndex = i + rowOffset

                                                                                    setHighlightedCell({ row: actualRowIndex, col: dayIndex })

                                                                                    console.log(`Right-clicked cell: row=${actualRowIndex}, col=${dayIndex}`)
                                                                                }}
                                                                            >
                                                                                <div
                                                                                    className="draggable_block"
                                                                                    style={{ backgroundColor: currentBlock.color }}
                                                                                    draggable
                                                                                    onDragStart={(e) =>
                                                                                        e.dataTransfer.setData("block", JSON.stringify(currentBlock))
                                                                                    }
                                                                                >
                                                                                    {currentBlock.name}
                                                                                    {isAltHeld &&
                                                                                        hoveredCell &&
                                                                                        hoveredCell.row >= i &&
                                                                                        hoveredCell.row < i + rowSpan &&
                                                                                        hoveredCell.col === dayIndex && (
                                                                                            <div
                                                                                                className="row-highlight-overlay"
                                                                                                style={{
                                                                                                    top: `${((hoveredCell.row - i) / rowSpan) * 100}%`,
                                                                                                    height: `${100 / rowSpan}%`,
                                                                                                }}
                                                                                            />
                                                                                        )}
                                                                                    <button
                                                                                        className="remove-button"
                                                                                        title="Remove Block"
                                                                                        onClick={(e) => {
                                                                                            e.stopPropagation()
                                                                                            setPlacedBlocks((prev) => {
                                                                                                const newBlocks = { ...prev }
                                                                                                Object.keys(newBlocks).forEach((key) => {
                                                                                                    if (newBlocks[key]?.id === currentBlock.id) {
                                                                                                        delete newBlocks[key]
                                                                                                    }
                                                                                                })
                                                                                                return newBlocks
                                                                                            })
                                                                                        }}
                                                                                    >
                                                                                        ×
                                                                                    </button>
                                                                                </div>
                                                                            </td>
                                                                        )
                                                                    })}
                                                                </tr>,
                                                            )
                                                        }
                                                        return rows
                                                    })()}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="placeholder_container">
                                        <div className="placeholder">
                                            <p>Please save the table to view your schedule</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <ExportFAB tables={tables} selectedTableIndex={selectedTableIndex} />
        </div >
    );
}

export default MySched