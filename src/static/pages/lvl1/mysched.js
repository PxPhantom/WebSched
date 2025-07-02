"use client"

import { useState, useEffect, useRef } from "react"
import "../../css/mysched.css"
import Header from "../../pages/lvl1/header"
import * as img from "../../img/images.js"
import { timetableAPI } from "./api-utils.js"

function MySched() {
    const [currentTime, setCurrentTime] = useState("")
    const [timezoneInfo, setTimezoneInfo] = useState({ label: "", offset: 0 })
    const [tables, setTables] = useState([])
    const [user_search_input, setSearchTerm] = useState("")
    const [isEditing, setIsEditing] = useState(false)
    const [currentTable, setCurrentTable] = useState(null)
    const [expandedIndex, setExpandedIndex] = useState(null)
    const daysToShow = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    const filteredTables = tables.filter((table) => table.name.toLowerCase().includes(user_search_input.toLowerCase()))
    const [blocks, setBlocks] = useState([])
    const [newBlockName, setNewBlockName] = useState("")
    const [newBlockColor, setNewBlockColor] = useState("#00ccff")
    const [placedBlocks, setPlacedBlocks] = useState({})
    const [activeClickBlock, setActiveClickBlock] = useState(null)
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

    // New state for API integration
    const [isLoading, setIsLoading] = useState(false)
    const [saveStatus, setSaveStatus] = useState("")

    // Load timetables from backend on component mount
    useEffect(() => {
        loadTimetablesFromBackend()
    }, [])

    const loadTimetablesFromBackend = async () => {
        try {
            setIsLoading(true)
            const backendTimetables = await timetableAPI.getAllTimetables()

            const frontendTables = backendTimetables.map((backendTable) => {
                const converted = timetableAPI.convertFromBackend(backendTable)
                return converted.table
            })

            setTables(frontendTables)

            // If there are tables, load the first one
            if (backendTimetables.length > 0) {
                await loadTimetableData(backendTimetables[0].id, 0)
            }
        } catch (error) {
            console.error("Failed to load timetables:", error)
            setSaveStatus("Failed to load timetables")
        } finally {
            setIsLoading(false)
        }
    }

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

            let savedTable
            if (table.id) {
                // Update existing timetable
                savedTable = await timetableAPI.updateTimetable(table.id, table, placedBlocks)
            } else {
                // Create new timetable
                savedTable = await timetableAPI.createTimetable(table, placedBlocks)
            }

            // Update the table with the backend ID
            setTables((prev) => {
                const updated = [...prev]
                updated[tableIndex] = { ...updated[tableIndex], id: savedTable.id, hasBeenSaved: true }
                return updated
            })

            setSaveStatus("Saved successfully!")
            setTimeout(() => setSaveStatus(""), 3000)
        } catch (error) {
            console.error("Failed to save timetable:", error)
            setSaveStatus("Failed to save timetable")
            setTimeout(() => setSaveStatus(""), 5000)
        } finally {
            setIsLoading(false)
        }
    }

    const deleteTimetableFromBackend = async (tableIndex) => {
        try {
            const table = tables[tableIndex]
            if (table.id) {
                await timetableAPI.deleteTimetable(table.id)
            }

            // Remove from frontend
            setTables((prev) => prev.filter((_, index) => index !== tableIndex))

            // Reset UI state if this was the selected table
            if (selectedTableIndex === tableIndex) {
                setSelectedTableIndex(null)
                setCurrentTable(null)
                setPlacedBlocks({})
                setIsTableSaved(false)
                setBlocks([])
            }

            setSaveStatus("Timetable deleted successfully!")
            setTimeout(() => setSaveStatus(""), 3000)
        } catch (error) {
            console.error("Failed to delete timetable:", error)
            setSaveStatus("Failed to delete timetable")
            setTimeout(() => setSaveStatus(""), 5000)
        }
    }

    useEffect(() => {
        const updateTime = () => {
            const now = new Date()

            const localFormatted = now.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
            })

            const tzLabel = Intl.DateTimeFormat().resolvedOptions().timeZone

            const offsetInMinutes = -now.getTimezoneOffset()
            const offsetHours = offsetInMinutes / 60

            setCurrentTime((prev) => (prev !== localFormatted ? localFormatted : prev))
            setTimezoneInfo((prev) => {
                if (prev.label !== tzLabel || prev.offset !== offsetHours) {
                    return { label: tzLabel, offset: offsetHours }
                }
                return prev
            })
        }

        updateTime() // initial
        const interval = setInterval(updateTime, 1000)
        return () => clearInterval(interval)
    }, [])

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
            name: `TitleMMMMMMMMMMMMMMMM ${newIndex}`,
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
    }

    const handleFieldChange = (index, field, value) => {
        setTables((prev) => {
            const updated = [...prev]
            updated[index] = { ...updated[index], [field]: value }
            return updated
        })

        // Update currentTable if it's the selected table - FIX FOR TIME PICKER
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

    function TimePicker({ label, hour, minute, is24Hour, onHourChange, onMinuteChange, onPeriodChange }) {
        return (
            <>
                <label>{label}</label>
                <div className="time_selecter">
                    <select
                        className="time_select"
                        value={is24Hour ? hour : hour % 12 || 12}
                        onChange={(e) => {
                            const newHour = Number.parseInt(e.target.value, 10)
                            const adjusted = is24Hour ? newHour : hour >= 12 ? (newHour % 12) + 12 : newHour % 12
                            onHourChange(adjusted)
                        }}
                    >
                        {Array.from({ length: is24Hour ? 24 : 12 }, (_, i) => (
                            <option key={i} value={is24Hour ? i : i + 1}>
                                {is24Hour ? i.toString().padStart(2, "0") : i + 1}
                            </option>
                        ))}
                    </select>
                    <select
                        className="time_select"
                        value={minute}
                        onChange={(e) => onMinuteChange(Number.parseInt(e.target.value, 10))}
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
                                const isPM = e.target.value === "PM"
                                const baseHour = hour % 12
                                onPeriodChange(isPM ? baseHour + 12 : baseHour)
                            }}
                        >
                            <option value="AM">AM</option>
                            <option value="PM">PM</option>
                        </select>
                    )}
                </div>
            </>
        )
    }

    return (
        <div className="mysched_page">
            <Header />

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
                    }}
                >
                    {saveStatus}
                </div>
            )}

            {/*Empty*/}
            <div className="mysched_page_container">
                {tables.length === 0 ? (
                    <div className="greeting_container">
                        <span>Empty Schedule? Create One Now!</span>
                        <button onClick={Button}>
                            <img src={img.plus || "/placeholder.svg"} alt="plus_sign"></img>Create New Table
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
                                    <img src={img.plus || "/placeholder.svg"} alt="plus_sign"></img>Create New Table
                                </button>
                            </div>
                            <div className="action_display">
                                <span className="table_current time">
                                    Local Time: [<p className="clock_value">{currentTime}</p>] [UTC{timezoneInfo.offset >= 0 ? "+" : ""}
                                    {timezoneInfo.offset} - {timezoneInfo.label}]
                                </span>
                                <span className="table_current time">
                                    Current Activity: [<p>NULLLLLL</p>]
                                </span>
                                <button className="edit_table" onClick={() => setIsEditing((prev) => !prev)}>
                                    <img src={isEditing ? img.save : img.edit} alt="toggle_edit"></img>
                                </button>
                            </div>
                        </div>
                        <div className="created_tables_container">
                            <div className="sidebar_container">
                                <div className="table_list_container">
                                    {filteredTables.map((table, index) => (
                                        <div className="table_list_item" key={index} title={table.name}>
                                            <button
                                                id={`table-${index}`}
                                                onClick={() => TableClick(index)}
                                                disabled={isEditing}
                                                title={isEditing ? "Finish editing first" : ""}
                                                className={selectedTableIndex === index ? "active_table_button" : ""}
                                            >
                                                {" "}
                                                {table.name}{" "}
                                            </button>
                                            {isEditing && expandedIndex === index && (
                                                <div className="table_accordion_content">
                                                    <label>Title:</label>
                                                    <input
                                                        type="text"
                                                        value={table.name}
                                                        onChange={(e) => handleFieldChange(index, "name", e.target.value)}
                                                    />
                                                    <label>Timezone:</label>
                                                    <select
                                                        className="timezone_select"
                                                        value={table.timezone}
                                                        onChange={(e) => handleFieldChange(index, "timezone", e.target.value)}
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
                                                    <label>Starting Time:</label>
                                                    <div className="start_time_selecter">
                                                        <TimePicker
                                                            hour={table.startHour}
                                                            minute={table.startMinute}
                                                            is24Hour={table.is24Hour}
                                                            onHourChange={(h) => handleFieldChange(index, "startHour", h)}
                                                            onMinuteChange={(m) => handleFieldChange(index, "startMinute", m)}
                                                            onPeriodChange={(h) => handleFieldChange(index, "startHour", h)}
                                                        />
                                                    </div>
                                                    <label>End Time:</label>
                                                    <div className="end_time_selecter">
                                                        <TimePicker
                                                            hour={table.endHour}
                                                            minute={table.endMinute}
                                                            is24Hour={table.is24Hour}
                                                            onHourChange={(h) => handleFieldChange(index, "endHour", h)}
                                                            onMinuteChange={(m) => handleFieldChange(index, "endMinute", m)}
                                                            onPeriodChange={(h) => handleFieldChange(index, "endHour", h)}
                                                        />
                                                    </div>
                                                    <label>24-Hour Format:</label>
                                                    <input
                                                        type="checkbox"
                                                        checked={table.is24Hour}
                                                        onChange={(e) => handleFieldChange(index, "is24Hour", e.target.checked)}
                                                    />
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
                                                                value={newBlockColor}
                                                                onChange={(e) => setNewBlockColor(e.target.value)}
                                                            />
                                                        </div>
                                                        <button
                                                            disabled={isInvalidTimeRange(table)}
                                                            title={
                                                                isInvalidTimeRange(table)
                                                                    ? "Invalid time range: End time must be after start time."
                                                                    : ""
                                                            }
                                                            onClick={() => {
                                                                if (!newBlockName.trim()) return
                                                                const blockId = `${tables.indexOf(currentTable)}-${currentTable?.name || "table"}-draggable_block_${blocks.length}`
                                                                setBlocks([...blocks, { name: newBlockName, color: newBlockColor, id: blockId }])
                                                                setNewBlockName("")
                                                            }}
                                                        >
                                                            Add Block
                                                        </button>
                                                        <div className="block_preview_area">
                                                            {blocks.map((block, i) => (
                                                                <div
                                                                    key={i}
                                                                    className="draggable_block"
                                                                    draggable
                                                                    onDragStart={(e) => {
                                                                        e.dataTransfer.setData("block", JSON.stringify(block))
                                                                    }}
                                                                    style={{ backgroundColor: block.color }}
                                                                >
                                                                    {editingBlockId === block.id ? (
                                                                        <input
                                                                            type="text"
                                                                            value={tempBlockName}
                                                                            onChange={(e) => setTempBlockName(e.target.value)}
                                                                            onKeyDown={(e) => {
                                                                                if (e.key === "Enter") {
                                                                                    const newName = tempBlockName.trim()
                                                                                    if (newName) {
                                                                                        setBlocks((prev) =>
                                                                                            prev.map((b) => (b.id === block.id ? { ...b, name: newName } : b)),
                                                                                        )
                                                                                        setPlacedBlocks((prev) => {
                                                                                            const updated = { ...prev }
                                                                                            for (const key in updated) {
                                                                                                if (updated[key]?.id === block.id) {
                                                                                                    updated[key] = { ...updated[key], name: newName }
                                                                                                }
                                                                                            }
                                                                                            return updated
                                                                                        })
                                                                                    }
                                                                                    setEditingBlockId(null)
                                                                                } else if (e.key === "Escape") {
                                                                                    setEditingBlockId(null)
                                                                                }
                                                                            }}
                                                                            onBlur={() => setEditingBlockId(null)}
                                                                            autoFocus
                                                                        />
                                                                    ) : (
                                                                        <span
                                                                            onClick={() => {
                                                                                setEditingBlockId(block.id)
                                                                                setTempBlockName(block.name)
                                                                            }}
                                                                            style={{ cursor: "pointer", fontWeight: "bold" }}
                                                                        >
                                                                            {block.name}
                                                                        </span>
                                                                    )}

                                                                    <label className="draggable_multi-select">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={activeClickBlock?.id === block.id}
                                                                            onChange={(e) => {
                                                                                if (e.target.checked) {
                                                                                    setActiveClickBlock(block)
                                                                                } else {
                                                                                    setActiveClickBlock(null)
                                                                                }
                                                                            }}
                                                                        />
                                                                        <span className="checkmark">Click to Place/Drag</span>
                                                                    </label>
                                                                </div>
                                                            ))}
                                                        </div>

                                                        {/* Updated Save Button */}
                                                        {!table.hasBeenSaved && (
                                                            <button
                                                                onClick={async () => {
                                                                    await saveTimetableToBackend(index)
                                                                    setIsEditing(false)
                                                                    setIsTableSaved(true)
                                                                    setSelectedTableIndex(index)
                                                                }}
                                                                disabled={isLoading}
                                                            >
                                                                {isLoading ? "Saving..." : "Save to Database"}
                                                            </button>
                                                        )}

                                                        {/* Update Button for existing tables */}
                                                        {table.hasBeenSaved && (
                                                            <button
                                                                onClick={async () => {
                                                                    await saveTimetableToBackend(index)
                                                                }}
                                                                disabled={isLoading}
                                                                style={{ backgroundColor: "#28a745", color: "white" }}
                                                            >
                                                                {isLoading ? "Updating..." : "Update Database"}
                                                            </button>
                                                        )}

                                                        {/* Delete Button */}
                                                        {table.hasBeenSaved && (
                                                            <button
                                                                onClick={async () => {
                                                                    // Use window.confirm to avoid ESLint warning
                                                                    const shouldDelete = window.confirm(
                                                                        `Are you sure you want to delete "${table.name}"? This action cannot be undone.`,
                                                                    )
                                                                    if (shouldDelete) {
                                                                        await deleteTimetableFromBackend(index)
                                                                    }
                                                                }}
                                                                disabled={isLoading}
                                                                style={{ backgroundColor: "#dc3545", color: "white", marginTop: "10px" }}
                                                            >
                                                                Delete Timetable
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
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
                                                            rows.push(
                                                                <tr key={i}>
                                                                    <td>{label}</td>
                                                                    {daysToShow.map((_, dayIndex) => {
                                                                        const cellKey = `${i}-${dayIndex}`
                                                                        const currentBlock = placedBlocks[cellKey]

                                                                        if (renderedCells[cellKey]) return null

                                                                        if (!currentBlock) {
                                                                            return (
                                                                                <td
                                                                                    key={dayIndex}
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
                                                                                            setPlacedBlocks((prev) => ({ ...prev, ...updates }))
                                                                                            setIsDraggingVertical(false)
                                                                                            setDragStartCell(null)
                                                                                            setDragOverCell(null)
                                                                                        }
                                                                                    }}
                                                                                    onDragOver={(e) => e.preventDefault()}
                                                                                    style={{ cursor: activeClickBlock ? "pointer" : "default" }}
                                                                                />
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

                                                                        return (
                                                                            <td
                                                                                key={dayIndex}
                                                                                rowSpan={rowSpan}
                                                                                onMouseMove={(e) => {
                                                                                    if (!isAltHeld) return
                                                                                    const rect = e.currentTarget.getBoundingClientRect()
                                                                                    const offsetY = e.clientY - rect.top
                                                                                    const perRowHeight = rect.height / rowSpan
                                                                                    const rowOffset = Math.floor(offsetY / perRowHeight)
                                                                                    const actualRowIndex = i + rowOffset
                                                                                    updateHoveredCell(actualRowIndex, dayIndex)
                                                                                    /*console.log(`Hovering cell: row=${actualRowIndex}, col=${dayIndex}`);*/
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
                                                                                onDrop={(e) => {
                                                                                    const rawData = e.dataTransfer.getData("block")
                                                                                    if (!rawData) return
                                                                                    const block = JSON.parse(rawData)
                                                                                    const blockId = `${tables.indexOf(currentTable)}-${currentTable?.name || "table"}-draggable_block_${Date.now()}`
                                                                                    block.id = block.id || blockId

                                                                                    setPlacedBlocks((prev) => ({
                                                                                        ...prev,
                                                                                        [cellKey]: block,
                                                                                    }))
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
                                    <div className="placeholder">Please save table to see schedule</div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default MySched
