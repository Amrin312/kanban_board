import type { Column, ID, Tasks } from '../types'
import { Plus, Trash } from 'lucide-react';
import { SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from 'react';
import TaskCard from './TaskCard';

interface Props {
    column: Column;
    deleteColumn: (Id: ID) => void;
    updateColumn: (Id: ID, title: string) => void;
    createTask: (columnId: ID) => void;
    tasks: Tasks[];
    deleteTask: (id: ID) => void;
    updateTask: (id: ID, content: string) => void
}

const Columns = (props: Props) => {
    const { column, deleteColumn, updateColumn, createTask, tasks, deleteTask, updateTask } = props;
    const [editMode, setEditMode] = useState(false);

    const {setNodeRef, attributes, listeners, transform, transition, isDragging} = useSortable({
        id: column?.id,
        data: {
            type: "column",
            column
        },
        disabled: editMode
    });

    const style = {
        transition,
        transform: CSS.Transform.toString(transform),
    }

    const taskIds = useMemo(() => {
        return tasks.map(task => task.id);
    }, [tasks]);

    if(isDragging){
        return <div ref={setNodeRef} style={style} className='border rounded h-120 w-90 max-h-140 flex flex-col'></div>
    }

  return (
    <div ref={setNodeRef} style={style} className='
    border border-gray-300 rounded h-120 w-90 max-h-140 flex flex-col
    '>

        <div {...attributes} {...listeners} 
        onClick={() => setEditMode(true)}
        className='
        text-md h-14 cursor-grab rounded-md rounded-b-none bg-gray-200 p-3 font-bold flex justify-between items-center
        '>
           {!editMode && column.title}
            {editMode && <input type="text" value={column?.title} autoFocus 
            onBlur={() => setEditMode(false)}
            className="px-2"
            onChange={(e) => updateColumn(column.id, e.target.value)}
            onKeyDown={(e) => {
                if(e.key !== "Enter") return;

                setEditMode(false);           
            }}
            />}
            <div onClick={() => deleteColumn(column.id)} ><Trash /> </div>  
        </div>


        {/* task content */}
        <div className='flex flex-grow flex-col gap-2 p-4 overflow-y-auto overflow-x-hidden'>
            <SortableContext items={taskIds}>
                {tasks?.map(task => {
                    return (  
                        <TaskCard task={task} key={task.id} deleteTask={deleteTask} updateTask={updateTask} />
                    )
                })}
            </SortableContext>
        </div>


        {/* footer  */}
        <button className='flex gap-2 items-center justify-center p-4 border-t border-gray-300 cursor-pointer text-gray-600 font-bold'
        onClick={() => {
            createTask(column.id)
        }}
        ><Plus /> Add Task</button>

    </div>
  )
}

export default Columns