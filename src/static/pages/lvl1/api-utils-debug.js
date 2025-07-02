// API utility functions for communicating with Django backend - ENHANCED DEBUG VERSION
const API_BASE_URL = "http://127.0.0.1:8000/api"

// Helper function to convert frontend time format to backend format - ENHANCED DEBUG
const convertTimeToBackend = (hour, minute) => {
    console.log(`🕐 Converting time: ${hour}:${minute}`)

    // Ensure hour is within valid range (0-23)
    const validHour = Math.max(0, Math.min(23, Math.floor(hour)))
    // Ensure minute is within valid range (0-59)
    const validMinute = Math.max(0, Math.min(59, Math.floor(minute)))

    const result = `${validHour.toString().padStart(2, "0")}:${validMinute.toString().padStart(2, "0")}`
    console.log(`🕐 Converted to: ${result}`)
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
        const startHour = Math.floor(startTotalMinutes / 60)
        const startMinute = startTotalMinutes % 60
        const endHour = Math.floor(endTotalMinutes / 60)
        const endMinute = endTotalMinutes % 60

        console.log(`🕐 Calculated times: ${startHour}:${startMinute} to ${endHour}:${endMinute}`)

        // Handle day boundary crossings
        const finalStartHour = startHour % 24
        const finalStartMinute = startMinute
        const finalEndHour = endHour % 24
        const finalEndMinute = endMinute

        console.log(`🕐 Final times: ${finalStartHour}:${finalStartMinute} to ${finalEndHour}:${finalEndMinute}`)

        // Skip blocks that would create invalid times
        if (finalEndHour < finalStartHour || (finalEndHour === finalStartHour && finalEndMinute <= finalStartMinute)) {
            console.warn(
                `⚠️ Skipping invalid time block: ${finalStartHour}:${finalStartMinute} to ${finalEndHour}:${finalEndMinute}`,
            )
            return
        }

        // Only add the block once (for the first cell of a multi-cell block)
        const blockStartTime = convertTimeToBackend(finalStartHour, finalStartMinute)
        const blockEndTime = convertTimeToBackend(finalEndHour, finalEndMinute)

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

    // Check if blocks exist and is an array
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

        // Ensure valid row indices
        if (startRowIndex < 0 || endRowIndex < 0) {
            console.warn("Block outside table time range:", block)
            return
        }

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
            console.log("📡 Fetching all timetables from:", `${API_BASE_URL}/timetables/`)
            const response = await fetch(`${API_BASE_URL}/timetables/`)

            console.log("📡 Response status:", response.status)

            if (!response.ok) {
                const errorText = await response.text()
                console.error("❌ API Error Response:", errorText)
                throw new Error(`Failed to fetch timetables: ${response.status} ${response.statusText}`)
            }

            const data = await response.json()
            console.log("✅ Fetched timetables:", data)
            return data
        } catch (error) {
            console.error("❌ Error fetching timetables:", error)
            throw error
        }
    },

    // Get a specific timetable by ID
    async getTimetable(id) {
        try {
            console.log("📡 Fetching timetable:", id)
            const response = await fetch(`${API_BASE_URL}/timetables/${id}/`)

            if (!response.ok) {
                const errorText = await response.text()
                console.error("❌ API Error Response:", errorText)
                throw new Error(`Failed to fetch timetable: ${response.status} ${response.statusText}`)
            }

            const data = await response.json()
            console.log("✅ Fetched timetable:", data)
            return data
        } catch (error) {
            console.error("❌ Error fetching timetable:", error)
            throw error
        }
    },

    // Create a new timetable
    async createTimetable(table, placedBlocks) {
        try {
            const backendData = convertTableToBackend(table, placedBlocks)
            console.log("📡 Creating timetable with data:", backendData)

            const response = await fetch(`${API_BASE_URL}/timetables/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(backendData),
            })

            console.log("📡 Create response status:", response.status)

            if (!response.ok) {
                const errorData = await response.text()
                console.error("❌ Create API Error Response:", errorData)

                try {
                    const jsonError = JSON.parse(errorData)
                    throw new Error(`Failed to create timetable: ${JSON.stringify(jsonError)}`)
                } catch {
                    throw new Error(`Failed to create timetable: ${response.status} ${response.statusText} - ${errorData}`)
                }
            }

            const result = await response.json()
            console.log("✅ Created timetable:", result)
            return result
        } catch (error) {
            console.error("❌ Error creating timetable:", error)
            throw error
        }
    },

    // Update an existing timetable
    async updateTimetable(id, table, placedBlocks) {
        try {
            const backendData = convertTableToBackend(table, placedBlocks)
            console.log("📡 Updating timetable", id, "with data:", backendData)

            const response = await fetch(`${API_BASE_URL}/timetables/${id}/`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(backendData),
            })

            console.log("📡 Update response status:", response.status)

            if (!response.ok) {
                const errorData = await response.text()
                console.error("❌ Update API Error Response:", errorData)

                try {
                    const jsonError = JSON.parse(errorData)
                    throw new Error(`Failed to update timetable: ${JSON.stringify(jsonError)}`)
                } catch {
                    throw new Error(`Failed to update timetable: ${response.status} ${response.statusText} - ${errorData}`)
                }
            }

            const result = await response.json()
            console.log("✅ Updated timetable:", result)
            return result
        } catch (error) {
            console.error("❌ Error updating timetable:", error)
            throw error
        }
    },

    // Delete a timetable
    async deleteTimetable(id) {
        try {
            console.log("📡 Deleting timetable:", id)
            const response = await fetch(`${API_BASE_URL}/timetables/${id}/`, {
                method: "DELETE",
            })

            console.log("📡 Delete response status:", response.status)

            if (!response.ok) {
                const errorText = await response.text()
                console.error("❌ Delete API Error Response:", errorText)
                throw new Error(`Failed to delete timetable: ${response.status} ${response.statusText}`)
            }

            console.log("✅ Timetable deleted successfully")
            return true
        } catch (error) {
            console.error("❌ Error deleting timetable:", error)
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
