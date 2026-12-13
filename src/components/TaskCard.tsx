import React, { useState } from 'react'
import type { ID, Tasks } from '../types'
import { Trash } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from "@dnd-kit/utilities";

interface Props {
    task: Tasks;
    deleteTask: (id: ID) => void;
    updateTask: (id: ID, content: string) => void;
}

const TaskCard = (props: Props) => {
    const { task, deleteTask, updateTask } = props;
    const [mouseOver, setMouseOver] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);

    const {setNodeRef, attributes, listeners, transform, transition, isDragging} = useSortable({
            id: task?.id,
            data: {
                type: "task",
                task
            },
            disabled: editMode
        });

    const style = {
        transition,
        transform: CSS.Transform.toString(transform),
    }


    const toggleEditMode = () => {
        setEditMode(prev => !prev);
        setMouseOver(false);
    }


    if(isDragging){
        return <div ref={setNodeRef} style={style} className='p-4 flex justify-between items-center
    h-20 border-l-blue-950 border border-l-4 border-gray-300 bg-amber-300 rounded cursor-grab' />
            
    }

    if(editMode){
        return (
            <div ref={setNodeRef} style={style} {...attributes} {...listeners}
            className='p-4 flex justify-between items-center h-20
             bg-gray-200 rounded text-white cursor-grab'>

                <textarea
                    value={task.content}
                    autoFocus
                    className="h-18 w-full resize-none"
                    onBlur={toggleEditMode}
                    onChange={e => updateTask(task.id, e.target.value)}
                    onKeyDown={e => {
                        if (e.key === 'Enter' && e.shiftKey) {
                            toggleEditMode();
                        }
                    }}
                />
            </div>
        )
    }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}
    onClick={toggleEditMode}
    className='p-4 flex justify-between items-center
    h-20 border-l-blue-950 border border-l-4 bg-amber-300 border-gray-300 rounded cursor-grab'
    onMouseOver={() => setMouseOver(true)}
    onMouseLeave={() => setMouseOver(false)}
    >
        {task.content}

        {
            mouseOver && <button className='cursor-pointer' onClick={() => deleteTask(task.id)}><Trash size={16} /></button>
        }
        

    </div>
  )
}

export default TaskCard