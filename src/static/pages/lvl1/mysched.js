import { useState } from 'react';
import '../../css/mysched.css';
import Header from '../../pages/lvl1/header';
import * as img from '../../img/images.js';
// To Do Fix Save and Edit Button
// Add Timezone Selector
// Improve UI
// Draggable Blocks - time
// More Qol

function MySched() {
    const [tables, setTables] = useState([]);
    const [user_search_input, setSearchTerm] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [currentTable, setCurrentTable] = useState(null);
    const [expandedIndex, setExpandedIndex] = useState(null);
    const daysToShow = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const filteredTables = tables.filter(table =>
        table.name.toLowerCase().includes(user_search_input.toLowerCase())
    );
    function Button() {
        const newIndex = tables.length + 1;
        const newTable = {
            name: `TitleMMMMMMMMMMMMMMMM ${newIndex}`,
            startHour: 9,
            startMinute: 30,
            endHour: 23,
            endMinute: 59,
            interval: 60,
            timezone: 'UTC - 8'
        };
        setTables([...tables, newTable]);
        setCurrentTable(newTable);
        setIsEditing(true);
        setSearchTerm("");
    }
    function TableClick(index) {
        setExpandedIndex(prev => (prev === index ? null : index));
        setIsEditing(true);
    }
    const handleFieldChange = (index, field, value) => {
        setTables(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };
    return (
        <div className='mysched_page'>
            <Header />
            {/*Empty*/}
            <div className='mysched_page_container'>
                {tables.length === 0 ? (
                    <div className='greeting_container'>
                        <span>Empty Schedule?Create One Now!</span>
                        <button onClick={Button}><img src={img.plus} alt="plus_sign"></img>Create New Table</button>
                    </div>
            ) : (<div className='created_container'> {/*Created*/}
                    <div className='action_sched_header'>
                        <div className='search_create'>
                            <input className='search_input' text="text" placeholder='Search Schedules...' value={user_search_input} onChange={(e) => setSearchTerm(e.target.value)}></input>
                            <button onClick={Button}><img src={img.plus} alt="plus_sign"></img>Create New Table</button>
                        </div>
                        <div className='action_display' >
                            <span className='table_current time'>
                                Current Time: [<p className='clock_value'>00:00</p>] [<p className='timezone'>UTC - 8</p>]
                            </span>
                            <span className='table_current time'>Current Activity: [<p>NULLLLLL</p>]</span>
                            <button className='edit_table' onClick={() => setIsEditing(prev => !prev)}><img src={isEditing ? img.save : img.edit} alt='toggle_edit'></img></button>
                        </div>
                    </div>
                    <div className='created_tables_container'>
                        <div className='sidebar_container'>
                            <div className='table_list_container'>
                                {filteredTables.map((table, index) => (
                                    <div className="table_list_item" key={index} title={table.name}>
                                    <button id={`table-${index}`} onClick={() => TableClick(index)}> {table.name} </button>
                                    {isEditing && expandedIndex === index && (
                                        <div className="table_accordion_content">
                                            <label>Title:</label>
                                            <input type="text" value={table.name} onChange={(e) => handleFieldChange(index, 'name', e.target.value)}/>
                                            <label>Timezone:</label>
                                            <input type="text" value={table.timezone} onChange={(e) => handleFieldChange(index, 'timezone', e.target.value)}/>
                                            <label>Starting Time:</label>
                                            <div className="start_time_selecter">
                                                <select className="time_select">
                                                    {Array.from({ length: 12 }, (_, i) => (
                                                        <option key={i + 1} value={i + 1}>{i + 1}</option>
                                                    ))}
                                                </select>
                                                <select className="time_select">
                                                    {Array.from({ length: 60 }, (_, i) => (
                                                        <option key={i} value={i}>{i.toString().padStart(2, '0')}</option>
                                                    ))}
                                                </select>
                                                <select className="time_select">
                                                    <option value="AM">AM</option>
                                                    <option value="PM">PM</option>
                                                </select>
                                            </div>
                                            <label>End Time:</label>
                                            <div className="end_time_selecter">
                                                <select className="time_select">
                                                    {Array.from({ length: 12 }, (_, i) => (
                                                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                                                    ))}
                                                </select>
                                                <select className="time_select">
                                                    {Array.from({ length: 60 }, (_, i) => (
                                                    <option key={i} value={i}>{i.toString().padStart(2, '0')}</option>
                                                    ))}
                                                </select>
                                                <select className="time_select">
                                                    <option value="AM">AM</option>
                                                    <option value="PM">PM</option>
                                                </select>
                                            </div>
                                        </div>
                                    )}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className='table_container'>
                            <div className='table'>
                                <table className='weekly_table'>
                                    <thead>
                                        <tr>
                                            <th>Time</th>
                                            {daysToShow.map((day, index) => (
                                            <th key={index}>{day}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentTable && (() => {
                                            const rows = [];
                                            const startTotal = currentTable.startHour * 60 + currentTable.startMinute;
                                            const endTotal = currentTable.endHour * 60 + currentTable.endMinute;
                                            const interval = currentTable.interval;
                                            for (let minutes = startTotal; minutes <= endTotal; minutes += interval) {
                                            const hour = Math.floor(minutes / 60);
                                            const minute = minutes % 60;
                                            const displayHour = hour % 12 === 0 ? 12 : hour % 12;
                                            const ampm = hour < 12 ? 'AM' : 'PM';
                                            const label = `${displayHour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${ampm}`;
                                            rows.push(
                                                <tr key={minutes}>
                                                <td>{label}</td>
                                                {daysToShow.map((_, dayIndex) => (
                                                    <td key={dayIndex}></td>
                                                ))}
                                                </tr>
                                            );
                                            }
                                            return rows;
                                        })()}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>)}
            </div>
        </div>
    );
}

export default MySched;