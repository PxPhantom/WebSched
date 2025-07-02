// API utility functions for communicating with Django backend
const API_BASE_URL = "http://127.0.0.1:8000/api"

// Helper function to convert frontend time format to backend format - ENHANCED DEBUG
const convertTimeToBackend = (hour, minute) => {
    console.log(`🕐 INPUT: convertTimeToBackend(${hour}, ${minute})`)
    console.log(`🕐 Types: hour=${typeof hour}, minute=${typeof minute}`)

    // Check for invalid inputs
    if (hour === undefined || hour === null || isNaN(hour)) {
        console.error(`❌ Invalid hour: ${hour}`)
        return "00:00"
    }

    if (minute === undefined || minute === null || isNaN(minute)) {
        console.error(`❌ Invalid minute: ${minute}`)
        return "00:00"
    }

    // Ensure hour is within valid range (0-23)
    const validHour = Math.max(0, Math.min(23, Math.floor(Number(hour))))
    // Ensure minute is within valid range (0-59)
    const validMinute = Math.max(0, Math.min(59, Math.floor(Number(minute))))

    const result = `${validHour.toString().padStart(2, "0")}:${validMinute.toString().padStart(2, "0")}`
    console.log(`🕐 OUTPUT: ${result}`)
    return result
}

// Helper function to convert backend time format to frontend format
const convertTimeFromBackend = (timeString) => {
    const [hour, minute] = timeString.split(":").map(Number)
    return { hour, minute }
}

// Helper function to convert frontend table to backend format - ENHANCED DEBUG
const convertTableToBackend = (table, placedBlocks) => {
    console.log("🔄 Converting table to backend format:")
    console.log("📋 Table:", table)
    console.log("🧩 Placed blocks:", placedBlocks)

    const blocks = []

    // Convert placed blocks to backend format
    Object.entries(placedBlocks).forEach(([cellKey, block]) => {
        console.log(`\n🧩 Processing block in cell ${cellKey}:`, block)

        const [rowIndex, dayIndex] = cellKey.split("-").map(Number)
        console.log(`📍 Row: ${rowIndex}, Day: ${dayIndex}`)

        // Validate table properties
        if (!table.startHour && table.startHour !== 0) {
            console.error("❌ table.startHour is invalid:", table.startHour)
            return
        }
        if (!table.startMinute && table.startMinute !== 0) {
            console.error("❌ table.startMinute is invalid:", table.startMinute)
            return
        }
        if (!table.interval) {
            console.error("❌ table.interval is invalid:", table.interval)
            return
        }

        // Calculate actual start and end times based on row position
        const startTotalMinutes = table.startHour * 60 + table.startMinute + rowIndex * table.interval
        console.log(`⏰ Start total minutes: ${startTotalMinutes}`)

        // Find the end of this block (look for consecutive cells with same block ID)
        let endRowIndex = rowIndex
        let nextCellKey = `${rowIndex + 1}-${dayIndex}`
        while (placedBlocks[nextCellKey] && placedBlocks[nextCellKey].id === block.id) {
            endRowIndex++
            nextCellKey = `${endRowIndex + 1}-${dayIndex}`
        }
        console.log(`📏 Block spans from row ${rowIndex} to ${endRowIndex}`)

        const endTotalMinutes = table.startHour * 60 + table.startMinute + (endRowIndex + 1) * table.interval
        console.log(`⏰ End total minutes: ${endTotalMinutes}`)

        // Convert to hours and minutes, ensuring valid time ranges
        const startHour = Math.floor(startTotalMinutes / 60) % 24
        const startMinute = startTotalMinutes % 60
        const endHour = Math.floor(endTotalMinutes / 60) % 24
        const endMinute = endTotalMinutes % 60

        console.log(`🕐 Calculated times: ${startHour}:${startMinute} to ${endHour}:${endMinute}`)
        console.log(
            `🕐 Types: startHour=${typeof startHour}, startMinute=${typeof startMinute}, endHour=${typeof endHour}, endMinute=${typeof endMinute}`,
        )

        // Skip blocks that would create invalid times (e.g., end before start due to day wrap)
        if (endHour < startHour || (endHour === startHour && endMinute <= startMinute)) {
            console.warn(`⚠️ Skipping invalid time block: ${startHour}:${startMinute} to ${endHour}:${endMinute}`)
            return
        }

        // Only add the block once (for the first cell of a multi-cell block)
        const blockStartTime = convertTimeToBackend(startHour, startMinute)
        const blockEndTime = convertTimeToBackend(endHour, endMinute)

        const isFirstCell = !blocks.some(
            (b) => b.title === block.name && b.day_of_week === dayIndex && b.start_time === blockStartTime,
        )

        if (isFirstCell) {
            const newBlock = {
                title: block.name,
                color: block.color,
                start_time: blockStartTime,
                end_time: blockEndTime,
                day_of_week: dayIndex,
            }

            console.log("✅ Adding block:", newBlock)
            blocks.push(newBlock)
        } else {
            console.log("⏭️ Skipping duplicate block")
        }
    })

    const backendData = {
        table_name: table.name,
        timezone: table.timezone,
        start_time: convertTimeToBackend(table.startHour, table.startMinute),
        end_time: convertTimeToBackend(table.endHour, table.endMinute),
        interval_minutes: table.interval,
        is_24_hour: table.is24Hour,
        blocks: blocks,
    }

    console.log("🎯 Final backend data:", JSON.stringify(backendData, null, 2))
    return backendData
}

// Helper function to convert backend table to frontend format
const convertTableFromBackend = (backendTable) => {
    const startTime = convertTimeFromBackend(backendTable.start_time)
    const endTime = convertTimeFromBackend(backendTable.end_time)

    const frontendTable = {
        name: backendTable.table_name,
        startHour: startTime.hour,
        startMinute: startTime.minute,
        endHour: endTime.hour,
        endMinute: endTime.minute,
        interval: backendTable.interval_minutes,
        timezone: backendTable.timezone,
        is24Hour: backendTable.is_24_hour,
        hasBeenSaved: true,
        id: backendTable.id,
    }

    return frontendTable
}

// Helper function to convert backend blocks to frontend placed blocks
const convertBlocksToPlacedBlocks = (backendTable) => {
    const placedBlocks = {}
    const table = convertTableFromBackend(backendTable)

    // Check if blocks exist and is an array - FIX FOR UNDEFINED ERROR
    if (!backendTable.blocks || !Array.isArray(backendTable.blocks)) {
        console.log("No blocks found or blocks is not an array:", backendTable.blocks)
        return placedBlocks
    }

    backendTable.blocks.forEach((block) => {
        const blockStartTime = convertTimeFromBackend(block.start_time)
        const blockEndTime = convertTimeFromBackend(block.end_time)

        // Calculate start row index
        const tableStartMinutes = table.startHour * 60 + table.startMinute
        const blockStartMinutes = blockStartTime.hour * 60 + blockStartTime.minute
        const blockEndMinutes = blockEndTime.hour * 60 + blockEndTime.minute

        const startRowIndex = Math.floor((blockStartMinutes - tableStartMinutes) / table.interval)
        const endRowIndex = Math.floor((blockEndMinutes - tableStartMinutes) / table.interval)

        // Place block in all cells it spans
        for (let rowIndex = startRowIndex; rowIndex < endRowIndex; rowIndex++) {
            const cellKey = `${rowIndex}-${block.day_of_week}`
            placedBlocks[cellKey] = {
                id: `backend-${block.id}`,
                name: block.title,
                color: block.color,
            }
        }
    })

    return placedBlocks
}

// API Functions
export const timetableAPI = {
    // Get all timetables
    async getAllTimetables() {
        try {
            const response = await fetch(`${API_BASE_URL}/timetables/`)
            if (!response.ok) throw new Error("Failed to fetch timetables")
            return await response.json()
        } catch (error) {
            console.error("Error fetching timetables:", error)
            throw error
        }
    },

    // Get a specific timetable by ID
    async getTimetable(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/timetables/${id}/`)
            if (!response.ok) throw new Error("Failed to fetch timetable")
            return await response.json()
        } catch (error) {
            console.error("Error fetching timetable:", error)
            throw error
        }
    },

    // Create a new timetable
    async createTimetable(table, placedBlocks) {
        try {
            const backendData = convertTableToBackend(table, placedBlocks)
            const response = await fetch(`${API_BASE_URL}/timetables/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(backendData),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(`Failed to create timetable: ${JSON.stringify(errorData)}`)
            }

            return await response.json()
        } catch (error) {
            console.error("Error creating timetable:", error)
            throw error
        }
    },

    // Update an existing timetable
    async updateTimetable(id, table, placedBlocks) {
        try {
            const backendData = convertTableToBackend(table, placedBlocks)
            const response = await fetch(`${API_BASE_URL}/timetables/${id}/`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(backendData),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(`Failed to update timetable: ${JSON.stringify(errorData)}`)
            }

            return await response.json()
        } catch (error) {
            console.error("Error updating timetable:", error)
            throw error
        }
    },

    // Delete a timetable
    async deleteTimetable(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/timetables/${id}/`, {
                method: "DELETE",
            })

            if (!response.ok) throw new Error("Failed to delete timetable")
            return true
        } catch (error) {
            console.error("Error deleting timetable:", error)
            throw error
        }
    },

    // Convert backend data to frontend format
    convertFromBackend(backendTable) {
        return {
            table: convertTableFromBackend(backendTable),
            placedBlocks: convertBlocksToPlacedBlocks(backendTable),
        }
    },
}
