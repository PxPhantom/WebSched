// API utility functions for communicating with Django backend - ROBUST VERSION WITH JWT AUTH
import { ACCESS_TOKEN, REFRESH_TOKEN } from '../../constant' // Adjust path as needed

const API_BASE_URL = "https://kriano314.pythonanywhere.com/api"

// Helper function to get JWT token from localStorage
const getAuthToken = () => {
    return localStorage.getItem(ACCESS_TOKEN) // Uses 'access'
}

// Helper function to get auth headers
const getAuthHeaders = () => {
    const token = getAuthToken()
    const headers = {
        'Content-Type': 'application/json',
    }
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }
    
    return headers
}

// Helper function to handle token refresh
const refreshToken = async () => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN) // Uses 'refresh'
    if (!refreshToken) {
        throw new Error('No refresh token available')
    }

    try {
        const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                refresh: refreshToken
            })
        })

        if (response.ok) {
            const data = await response.json()
            localStorage.setItem(ACCESS_TOKEN, data.access) // Uses 'access'
            return data.access
        } else {
            // Refresh token is invalid, redirect to login
            localStorage.removeItem(ACCESS_TOKEN) // Uses 'access'
            localStorage.removeItem(REFRESH_TOKEN) // Uses 'refresh'
            window.location.href = '/login'
            throw new Error('Session expired')
        }
    } catch (error) {
        console.error('Token refresh failed:', error)
        throw error
    }
}

// Enhanced fetch function with automatic token refresh
const authenticatedFetch = async (url, options = {}) => {
    const headers = getAuthHeaders()
    
    let response = await fetch(url, {
        ...options,
        headers: {
            ...headers,
            ...options.headers
        }
    })

    // If we get 401, try to refresh token and retry
    if (response.status === 401) {
        console.log('🔄 Token expired, attempting refresh...')
        try {
            await refreshToken()
            // Retry the request with new token
            const newHeaders = getAuthHeaders()
            response = await fetch(url, {
                ...options,
                headers: {
                    ...newHeaders,
                    ...options.headers
                }
            })
        } catch (refreshError) {
            console.error('Refresh failed:', refreshError)
            throw refreshError
        }
    }

    return response
}

// Helper function to convert frontend time format to backend format
const convertTimeToBackend = (hour, minute) => {
    console.log(`🕐 Converting time: ${hour}:${minute} (types: ${typeof hour}, ${typeof minute})`)

    // Handle undefined/null values
    if (hour === undefined || hour === null) {
        console.warn("⚠️ Hour is undefined/null, defaulting to 0")
        hour = 0
    }
    if (minute === undefined || minute === null) {
        console.warn("⚠️ Minute is undefined/null, defaulting to 0")
        minute = 0
    }

    // Convert to numbers and ensure valid range
    const validHour = Math.max(0, Math.min(23, Math.floor(Number(hour))))
    const validMinute = Math.max(0, Math.min(59, Math.floor(Number(minute))))

    const result = `${validHour.toString().padStart(2, "0")}:${validMinute.toString().padStart(2, "0")}`
    console.log(`🕐 Converted to: ${result}`)
    return result
}

// Helper function to convert backend time format to frontend format
const convertTimeFromBackend = (timeString) => {
    const [hour, minute] = timeString.split(":").map(Number)
    return { hour, minute }
}

// Helper function to convert frontend table to backend format - ROBUST VERSION
const convertTableToBackend = (table, placedBlocks) => {
    console.log("🔄 === STARTING ROBUST TABLE CONVERSION ===")
    console.log("📋 Input table:", JSON.stringify(table, null, 2))
    console.log("🧩 Input placedBlocks:", JSON.stringify(placedBlocks, null, 2))

    // Validate table exists
    if (!table) {
        console.error("❌ Table is null or undefined")
        throw new Error("Table data is required")
    }

    // Validate required table properties with defaults
    const safeTable = {
        name: table.name || "Untitled Schedule",
        startHour: table.startHour !== undefined ? table.startHour : 6,
        startMinute: table.startMinute !== undefined ? table.startMinute : 0,
        endHour: table.endHour !== undefined ? table.endHour : 18,
        endMinute: table.endMinute !== undefined ? table.endMinute : 0,
        interval: table.interval || 30,
        timezone: table.timezone || "UTC",
        is24Hour: table.is24Hour || false,
    }

    console.log("📋 Safe table after validation:", JSON.stringify(safeTable, null, 2))

    // Validate time range
    const startMinutes = safeTable.startHour * 60 + safeTable.startMinute
    const endMinutes = safeTable.endHour * 60 + safeTable.endMinute

    if (endMinutes <= startMinutes) {
        console.error("❌ Invalid time range: end time must be after start time")
        throw new Error("Invalid time range: end time must be after start time")
    }

    const blocks = []

    // Handle case where placedBlocks is empty or undefined
    if (!placedBlocks || typeof placedBlocks !== "object") {
        console.log("⚠️ No placed blocks or invalid placedBlocks object, creating empty blocks array")
    } else {
        // Convert placed blocks to backend format
        Object.entries(placedBlocks).forEach(([cellKey, block], index) => {
            console.log(`\n🧩 === PROCESSING BLOCK ${index + 1} ===`)
            console.log(`🧩 Cell key: ${cellKey}`)
            console.log(`🧩 Block data:`, JSON.stringify(block, null, 2))

            if (!block || !block.name) {
                console.warn(`⚠️ Invalid block data for cell ${cellKey}:`, block)
                return
            }

            const [rowIndex, dayIndex] = cellKey.split("-").map(Number)

            // Validate parsed indices
            if (isNaN(rowIndex) || isNaN(dayIndex)) {
                console.warn(`⚠️ Invalid cell key format: ${cellKey}`)
                return
            }

            console.log(`📍 Parsed position - Row: ${rowIndex}, Day: ${dayIndex}`)

            // Calculate actual start and end times based on row position
            const startTotalMinutes = safeTable.startHour * 60 + safeTable.startMinute + rowIndex * safeTable.interval
            console.log(
                `⏰ Start calculation: ${safeTable.startHour}*60 + ${safeTable.startMinute} + ${rowIndex}*${safeTable.interval} = ${startTotalMinutes}`,
            )

            // Find the end of this block (look for consecutive cells with same block ID)
            let endRowIndex = rowIndex
            let consecutiveCount = 1
            let nextCellKey = `${rowIndex + 1}-${dayIndex}`

            console.log(`🔍 Looking for consecutive blocks starting from ${nextCellKey}`)
            while (placedBlocks[nextCellKey] && placedBlocks[nextCellKey].id === block.id) {
                endRowIndex++
                consecutiveCount++
                nextCellKey = `${endRowIndex + 1}-${dayIndex}`
                console.log(`🔍 Found consecutive block at row ${endRowIndex}`)
            }

            console.log(`📏 Block spans ${consecutiveCount} cells from row ${rowIndex} to ${endRowIndex}`)

            const endTotalMinutes = safeTable.startHour * 60 + safeTable.startMinute + (endRowIndex + 1) * safeTable.interval
            console.log(`⏰ End calculation: ${endTotalMinutes}`)

            // Convert to hours and minutes
            const startHour = Math.floor(startTotalMinutes / 60) % 24
            const startMinute = startTotalMinutes % 60
            const endHour = Math.floor(endTotalMinutes / 60) % 24
            const endMinute = endTotalMinutes % 60

            console.log(`🕐 Calculated times: ${startHour}:${startMinute} to ${endHour}:${endMinute}`)

            // Skip blocks that would create invalid times
            if (endHour < startHour || (endHour === startHour && endMinute <= startMinute)) {
                console.warn(`⚠️ Skipping invalid time block: ${startHour}:${startMinute} to ${endHour}:${endMinute}`)
                return
            }

            // Only add the block once (for the first cell of a multi-cell block)
            const blockStartTime = convertTimeToBackend(startHour, startMinute)
            const blockEndTime = convertTimeToBackend(endHour, endMinute)

            const isDuplicate = blocks.some(
                (b) => b.title === block.name && b.day_of_week === dayIndex && b.start_time === blockStartTime,
            )

            console.log(`🔍 Checking for duplicates: ${isDuplicate ? "DUPLICATE FOUND" : "UNIQUE BLOCK"}`)

            if (!isDuplicate) {
                const newBlock = {
                    title: block.name,
                    color: block.color || "#00ccff",
                    start_time: blockStartTime,
                    end_time: blockEndTime,
                    day_of_week: dayIndex,
                }

                console.log("✅ Adding block to backend data:", JSON.stringify(newBlock, null, 2))
                blocks.push(newBlock)
            } else {
                console.log("⏭️ Skipping duplicate block")
            }
        })
    }

    const backendData = {
        table_name: safeTable.name,
        timezone: safeTable.timezone,
        start_time: convertTimeToBackend(safeTable.startHour, safeTable.startMinute),
        end_time: convertTimeToBackend(safeTable.endHour, safeTable.endMinute),
        interval_minutes: safeTable.interval,
        is_24_hour: safeTable.is24Hour,
        blocks: blocks,
    }

    console.log("🎯 === FINAL BACKEND DATA ===")
    console.log(JSON.stringify(backendData, null, 2))
    console.log(`📊 Total blocks to send: ${blocks.length}`)
    console.log("🔄 === CONVERSION COMPLETE ===\n")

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
            const response = await authenticatedFetch(`${API_BASE_URL}/timetables/`)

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
            const response = await authenticatedFetch(`${API_BASE_URL}/timetables/${id}/`)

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
            console.log("📡 === CREATING TIMETABLE ===")
            console.log("📡 Input table:", table)
            console.log("📡 Input placedBlocks:", placedBlocks)

            const backendData = convertTableToBackend(table, placedBlocks)

            console.log("📡 Sending POST request to:", `${API_BASE_URL}/timetables/`)
            console.log("📡 Request body:", JSON.stringify(backendData, null, 2))

            const response = await authenticatedFetch(`${API_BASE_URL}/timetables/`, {
                method: "POST",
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
            console.log("✅ Created timetable response:", JSON.stringify(result, null, 2))
            console.log("📊 Created timetable blocks count:", result.blocks?.length || 0)
            return result
        } catch (error) {
            console.error("❌ Error creating timetable:", error)
            throw error
        }
    },

    // Update an existing timetable
    async updateTimetable(id, table, placedBlocks) {
        try {
            console.log("📡 === UPDATING TIMETABLE ===")
            console.log("📡 Timetable ID:", id)
            console.log("📡 Input table:", table)
            console.log("📡 Input placedBlocks:", placedBlocks)

            const backendData = convertTableToBackend(table, placedBlocks)

            console.log("📡 Sending PUT request to:", `${API_BASE_URL}/timetables/${id}/`)
            console.log("📡 Request body:", JSON.stringify(backendData, null, 2))

            const response = await authenticatedFetch(`${API_BASE_URL}/timetables/${id}/`, {
                method: "PUT",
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
            console.log("✅ Updated timetable response:", JSON.stringify(result, null, 2))
            console.log("📊 Updated timetable blocks count:", result.blocks?.length || 0)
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
            const response = await authenticatedFetch(`${API_BASE_URL}/timetables/${id}/`, {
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
