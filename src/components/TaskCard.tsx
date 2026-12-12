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
                type: "Task",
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


    if(editMode){
        return (
            <div ref={setNodeRef} style={style} {...attributes} {...listeners}
            className='p-4 flex justify-between items-center h-20
             bg-gray-200 rounded text-white cursor-grab'>

                <textarea  name="" id="" className='h-18 w-full resize-none' autoFocus placeholder='Task content...' onBlur={toggleEditMode} 
                onKeyDown={e => {
                    if(e.key === 'Enter' && e.shiftKey) toggleEditMode();
                }}
                onChange={e => updateTask(task.id, e.target.value)}
                >{task.content}</textarea>
            </div>
        )
    }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}
    onClick={toggleEditMode}
    className='p-4 flex justify-between items-center
     h-20 bg-blue-950 rounded text-white cursor-grab'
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