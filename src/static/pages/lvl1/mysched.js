import { useState } from 'react';
import '../../css/mysched.css';
import Header from '../../pages/lvl1/header';
import * as img from '../../img/images.js';
function MySched() {
    const [tables, setTables] = useState([]);
    const [user_search_input, setSearchTerm] = useState("");
    const daysToShow = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    function Button() { 
        const newIndex = tables.length + 1;
        const newTable = { name: `Table ${newIndex}` };
        setTables([...tables, newTable]);
        console.log("TableCreated:", newTable.name);
    }
    const filteredTables = tables.filter(table =>
        table.name.toLowerCase().includes(user_search_input.toLowerCase())
    );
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
                            <button onClick={Button}><img src={img.plus} alt="plus_sign"></img>Create New</button>
                        </div>
                    </div>
                    <div className='created_tables_container'>
                        <div className='created_table_content'>
                            <div className='table_list_container'>
                                {filteredTables.map((table, index) => (
                                    <div className="table_list_item" key={index} title={table.name}>
                                        <span>{table.name}</span>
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
                                        {[...Array(24)].map((_, hour) => (
                                            <tr key={hour}>
                                                <td>{`${hour.toString().padStart(2, '0')}:00 ${hour < 12 ? 'AM' : 'PM'}`}</td>
                                                        {daysToShow.map((_, dayIndex) => (
                                                    <td key={dayIndex}></td>
                                                ))}
                                            </tr>
                                        ))}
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